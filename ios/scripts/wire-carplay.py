"""Wire Fawz CarPlay into the generated Capacitor iOS project."""
import pathlib
import plistlib
import re

ENTITLEMENT = 'com.apple.developer.carplay-audio'
SCENE_ROLE = 'CPTemplateApplicationSceneSessionRoleApplication'
ENTITLEMENTS_FILE = '../../native/ios/FawzIslam/App/App.entitlements'
HAVE_DUA = (pathlib.Path(__file__).resolve().parents[1] / 'native/ios/CarPlay/fawz_travel_dua.mp3').exists()
ENTRIES = (
    ('FawzCarCatalog.swift', 'Sources', 'sourcecode.swift'),
    ('FawzCarPlayback.swift', 'Sources', 'sourcecode.swift'),
    ('FawzCarWebAudio.swift', 'Sources', 'sourcecode.swift'),
    ('FawzCarPlaySceneDelegate.swift', 'Sources', 'sourcecode.swift'),
    ('fawz_travel_dua.mp3', 'Resources', 'audio.mp3'),
    ('fawz-car-icon.png', 'Resources', 'image.png'),
    ('FawzReaderPlugin.swift', 'Sources', 'sourcecode.swift'),
)


def insert_once(text, old, new):
    if new in text:
        return text
    if text.count(old) != 1:
        raise ValueError(f'Expected one anchor: {old!r}')
    return text.replace(old, new, 1)


def project_with_carplay(pbx):
    for i, (name, phase, kind) in enumerate(ENTRIES, 1):
        if name == 'fawz_travel_dua.mp3' and not HAVE_DUA:
            continue
        reference, build = f'FACA000000000000000000{i:02d}', f'FACA000000000000000001{i:02d}'
        build_end = '/* End PBXBuildFile section */'
        ref_end = '/* End PBXFileReference section */'
        if not re.search(rf'^\s*{build}\s+/', pbx, re.MULTILINE):
            pbx = insert_once(pbx, build_end,
                              f'\t\t{build} /* {name} in {phase} */ = {{isa = PBXBuildFile; fileRef = {reference} /* {name} */; }};\n{build_end}')
        if not re.search(rf'^\s*{reference}\s+/', pbx, re.MULTILINE):
            pbx = insert_once(pbx, ref_end,
                              f'\t\t{reference} /* {name} */ = {{isa = PBXFileReference; lastKnownFileType = {kind}; path = {name}; sourceTree = "<group>"; }};\n{ref_end}')
        group = '\t\t\t\t504EC3071FED79650016851F /* AppDelegate.swift */,'
        source = '\t\t\t\t504EC3081FED79650016851F /* AppDelegate.swift in Sources */,'
        resource = '\t\t\t\t50B271D11FEDC1A000F3C39B /* public in Resources */,'
        for anchor, entry in ((group, f'\t\t\t\t{reference} /* {name} */,'),
                              (source if phase == 'Sources' else resource, f'\t\t\t\t{build} /* {name} in {phase} */,')):
            if entry not in pbx:
                pbx = insert_once(pbx, anchor, f'{entry}\n{anchor}')

    def app_build_settings(match):
        block = match[0]
        if 'INFOPLIST_FILE = App/Info.plist;' not in block:
            return block
        key = 'CODE_SIGN_ENTITLEMENTS = '
        existing = re.search(rf'{key}([^;]+);', block)
        if existing:
            if existing[1].strip('"') != ENTITLEMENTS_FILE:
                raise ValueError(f'Unexpected App entitlements path: {existing[1]}')
            return block
        setting = '\t\t\t\tINFOPLIST_FILE = App/Info.plist;'
        return insert_once(block, setting, f'\t\t\t\t{key}{ENTITLEMENTS_FILE};\n{setting}')

    return re.sub(r'buildSettings = \{.*?\n\t+\};', app_build_settings, pbx, flags=re.DOTALL)


def plan(root, payload):
    app = root / 'ios/App/App'
    files = {app / name: (payload / name).read_bytes() for name, _, _ in ENTRIES if name != 'fawz_travel_dua.mp3' or HAVE_DUA}
    pbx = root / 'ios/App/App.xcodeproj/project.pbxproj'
    files[pbx] = project_with_carplay(pbx.read_text()).encode()

    info_path = app / 'Info.plist'
    info = plistlib.loads(info_path.read_bytes())
    manifest = info['UIApplicationSceneManifest']
    manifest['UIApplicationSupportsMultipleScenes'] = True
    manifest['UISceneConfigurations'][SCENE_ROLE] = [{
        'UISceneClassName': 'CPTemplateApplicationScene',
        'UISceneConfigurationName': 'Fawz CarPlay',
        'UISceneDelegateClassName': '$(PRODUCT_MODULE_NAME).FawzCarPlaySceneDelegate',
    }]
    files[info_path] = plistlib.dumps(info)

    entitlements = root / 'native/ios/FawzIslam/App/App.entitlements'
    values = plistlib.loads(entitlements.read_bytes())
    values[ENTITLEMENT] = True
    files[entitlements] = plistlib.dumps(values)

    app_delegate = app / 'AppDelegate.swift'
    anchor = '        let config = UISceneConfiguration(name: "Default Configuration",'
    car = f'''        if connectingSceneSession.role.rawValue == "{SCENE_ROLE}" {{
            return UISceneConfiguration(name: "Fawz CarPlay", sessionRole: connectingSceneSession.role)
        }}
'''
    text = insert_once(app_delegate.read_text(), anchor, car + anchor)
    wake = '        FawzDownloads.shared.wake()\n        // Override point'
    back = '        FawzDownloads.shared.wake()\n        if application.applicationState == .background { FawzCarPlayback.shared.restoreAfterRelaunch() }\n        // Override point'
    files[app_delegate] = insert_once(text, wake, back).encode()

    bridge_hook = '''        let page = super.webView(with: frame, configuration: c)
        FawzCarWebAudio.shared.install(on: page)
        return page'''
    source = root / 'native/ios/FawzNative.swift'
    for bridge in (source, app / 'FawzNative.swift'):
        files[bridge] = insert_once(source.read_text(), '        return super.webView(with: frame, configuration: c)',
                                    bridge_hook).encode()
    return files


def changes(files):
    return {path: data for path, data in files.items() if not path.is_file() or path.read_bytes() != data}


if __name__ == '__main__':
    root = pathlib.Path(__file__).resolve().parents[1]
    for path, data in changes(plan(root, root / 'native/ios/CarPlay')).items():
        path.write_bytes(data)
