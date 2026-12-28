"""Applies Fawz's native iOS changes on top of the Capacitor-generated ios/ project (idempotent).

Run after `cap add ios` (already applied in this repo; rerun only if ios/ is regenerated):
    python scripts/patch-ios.py
"""
import pathlib, plistlib, re, shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
APP = ROOT / 'ios' / 'App' / 'App'
PBX = ROOT / 'ios' / 'App' / 'App.xcodeproj' / 'project.pbxproj'
NATIVE = ROOT / 'native' / 'ios'
SOUNDS = ['fawz-alarm-beeps.wav', 'fawz-alarm-soft.wav'] + [f'fawz-{n}.wav' for n in ['rain', 'window', 'waves', 'stream', 'wind', 'birds']] + ['fawz-note.wav', 'fawz-recitation.wav'] + [f'fawz-{n}.wav' for n in ['thunder_rain','roof_rain','crickets','forest','cave','fire']] + [f'fawz-reminder-{n}.wav' for n in ['note','drop','pulse']]

shutil.copy(NATIVE / 'FawzNative.swift', APP / 'FawzNative.swift')
shutil.copy(NATIVE / 'FawzOffline.swift', APP / 'FawzOffline.swift')
shutil.copy(NATIVE / 'FawzAsr.swift', APP / 'FawzAsr.swift')
shutil.copy(NATIVE / 'FawzCtc.swift', APP / 'FawzCtc.swift')
HAVE_CTC = (ROOT / 'native' / 'ctc' / 'fawz-ctc.onnx').exists()
if HAVE_CTC: shutil.copy(ROOT / 'native' / 'ctc' / 'fawz-ctc.onnx', APP / 'fawz-ctc.onnx')
shutil.copy(NATIVE / 'FawzMaps.swift', APP / 'FawzMaps.swift')
shutil.copy(NATIVE / 'FawzBlockerPlugin.swift', APP / 'FawzBlockerPlugin.swift')
shutil.copy(NATIVE / 'FawzDnsPlugin.swift', APP / 'FawzDnsPlugin.swift')
shutil.copy(NATIVE / 'FawzLoudAlarm.swift', APP / 'FawzLoudAlarm.swift')
shutil.copy(NATIVE / 'FawzActions.swift', APP / 'FawzActions.swift')
shutil.copy(NATIVE / 'FawzLive.swift', APP / 'FawzLive.swift')
shutil.copy(NATIVE / 'FawzMaghribActivity.swift', APP / 'MaghribActivity.swift')
shutil.copy(NATIVE / 'FawzShortcuts.swift', APP / 'FawzShortcuts.swift')
for _l in ('en', 'ar'):
    (APP / f'{_l}.lproj').mkdir(exist_ok=True)
    shutil.copy(NATIVE / f'{_l}.lproj' / 'AppShortcuts.strings', APP / f'{_l}.lproj' / 'AppShortcuts.strings')
shutil.copy(NATIVE / 'FawzShortcuts.xcstrings', APP / 'FawzShortcuts.xcstrings')
shutil.copy(NATIVE / 'FawzIslam' / 'App' / 'FawzIslamPlugin.swift', APP / 'FawzIslamPlugin.swift')
shutil.copy(NATIVE / 'FawzIslam' / 'App' / 'FawzQuickPlugin.swift', APP / 'FawzQuickPlugin.swift')
shutil.copy(NATIVE / 'FawzIslam' / 'Shared' / 'Core' / 'QuickControls.swift', APP / 'QuickControls.swift')
shutil.copy(NATIVE / 'FawzIslam' / 'Shared' / 'Resources' / 'QuickControls.xcstrings', APP / 'QuickControls.xcstrings')
shutil.copy(NATIVE / 'FawzIslam' / 'Shared' / 'Core' / 'IslamSettings.swift', APP / 'IslamSettings.swift')
shutil.copy(NATIVE / 'FawzIslam' / 'Shared' / 'Core' / 'WidgetStore.swift', APP / 'WidgetStore.swift')
shutil.copy(NATIVE / 'FawzIslam' / 'Shared' / 'Core' / 'ToolLinks.swift', APP / 'ToolLinks.swift')
shutil.copy(NATIVE / 'FawzIslam' / 'Shared' / 'WidgetKit' / 'extra-content.json', APP / 'extra-content.json')
shutil.copy(NATIVE / 'PrivacyInfo.xcprivacy', APP / 'PrivacyInfo.xcprivacy')
shutil.copy(NATIVE / 'LaunchScreen.storyboard', APP / 'Base.lproj' / 'LaunchScreen.storyboard')
for s in SOUNDS:
    shutil.copy(ROOT / 'native' / 'sounds' / s, APP / s)

_ad = APP / 'AppDelegate.swift'
_adt = _ad.read_text(encoding='utf-8')
if '@UIApplicationMain' in _adt:
    _ad.write_text(_adt.replace('@UIApplicationMain', '@main', 1), encoding='utf-8')

_adt = _ad.read_text(encoding='utf-8')
if 'FawzDownloads.shared.wake()' not in _adt:
    _adt = _adt.replace('        // Override point for customization after application launch.',
        '        FawzDownloads.shared.wake()\n        // Override point for customization after application launch.')
if 'handleEventsForBackgroundURLSession identifier:' not in _adt:
    pos = _adt.rfind('}')
    _adt = _adt[:pos] + '''
    func application(_ application: UIApplication, handleEventsForBackgroundURLSession identifier: String, completionHandler: @escaping () -> Void) {
        if identifier == FawzDownloads.identifier {
            FawzDownloads.shared.completion = completionHandler
            FawzDownloads.shared.wake()
        } else if identifier == "app.jawna.fawz.audio" {
            FawzAudioDownloader.shared.backgroundCompletion = completionHandler
            FawzAudioDownloader.shared.wake()
        } else { completionHandler() }
    }
''' + _adt[pos:]
if 'FawzDeviceClient.register()' not in _adt:
    _adt = _adt.replace('        FawzDownloads.shared.wake()', '        FawzDeviceClient.register()\n        FawzWatchAccount.shared.start()\n        FawzDownloads.shared.wake()', 1)
if 'didReceiveRemoteNotification userInfo' not in _adt:
    pos = _adt.rfind('}')
    _adt = _adt[:pos] + """
    func application(_ application: UIApplication, didReceiveRemoteNotification userInfo: [AnyHashable: Any], fetchCompletionHandler completion: @escaping (UIBackgroundFetchResult) -> Void) {
        guard FawzDeviceClient.enabled, userInfo["xsync"] is [String: Any] else { completion(.noData); return }
        Task {
            do { let r = try await FawzDeviceClient.exchange(); completion(r["signedIn"] as? Bool == true ? .newData : .noData) }
            catch { completion(.failed) }
        }
    }
""" + _adt[pos:]
if 'didRegisterForRemoteNotificationsWithDeviceToken' not in _adt:
    pos = _adt.rfind('}')
    _adt = _adt[:pos] + """
    func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        NotificationCenter.default.post(name: .capacitorDidRegisterForRemoteNotifications, object: deviceToken)
    }

    func application(_ application: UIApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) {
        NotificationCenter.default.post(name: .capacitorDidFailToRegisterForRemoteNotifications, object: error)
    }
""" + _adt[pos:]
if 'FawzPrayed.launch()' not in _adt:
    _adt = _adt.replace('        FawzDeviceClient.register()\n', '        FawzPrayed.launch()\n        FawzLive.launch()\n        FawzDeviceClient.register()\n', 1)
    assert 'FawzPrayed.launch()' in _adt
_ad.write_text(_adt, encoding='utf-8')

sd = (APP / 'SceneDelegate.swift').read_text(encoding='utf-8')
sd = sd.replace('window?.rootViewController = CAPBridgeViewController()', 'window?.rootViewController = FawzBridgeViewController()')
if 'FawzDeepLink.handle' not in sd:
    sd = sd.replace('        window?.makeKeyAndVisible()\n',
                    '        window?.makeKeyAndVisible()\n        FawzDeepLink.handle(connectionOptions.urlContexts.first?.url)\n', 1)
    sd = sd.replace('    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {\n',
                    '    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {\n        FawzDeepLink.handle(URLContexts.first?.url)\n', 1)
    assert sd.count('FawzDeepLink.handle') == 2, 'SceneDelegate anchors for FawzDeepLink not found'
if 'FawzQuickActions.handle' not in sd:
    sd = sd.replace('        FawzDeepLink.handle(connectionOptions.urlContexts.first?.url)\n',
                    '        FawzDeepLink.handle(connectionOptions.urlContexts.first?.url)\n        FawzQuickActions.handle(connectionOptions.shortcutItem)\n', 1)
    sd = sd.replace('    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {\n',
                    '    func windowScene(_ windowScene: UIWindowScene, performActionFor shortcutItem: UIApplicationShortcutItem, completionHandler: @escaping (Bool) -> Void) {\n'
                    '        completionHandler(FawzQuickActions.handle(shortcutItem))\n    }\n\n'
                    '    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {\n', 1)
    assert sd.count('FawzQuickActions.handle') == 2, 'SceneDelegate anchors for FawzQuickActions not found'
_l = '        FawzDeepLink.handle(connectionOptions.urlContexts.first?.url)\n        FawzQuickActions.handle(connectionOptions.shortcutItem)\n'
_w = '        window = UIWindow(windowScene: windowScene)\n'
assert sd.count(_l) == 1 and sd.count(_w) == 1, 'SceneDelegate anchors for the early start not found'
if sd.index(_l) > sd.index(_w):
    sd = sd.replace(_l, '', 1).replace(_w, _l + _w, 1)
(APP / 'SceneDelegate.swift').write_text(sd, encoding='utf-8')
sb = (APP / 'Base.lproj' / 'Main.storyboard').read_text(encoding='utf-8')
sb = sb.replace('customClass="CAPBridgeViewController" customModule="Capacitor"', 'customClass="FawzBridgeViewController" customModule="App" customModuleProvider="target"')
(APP / 'Base.lproj' / 'Main.storyboard').write_text(sb, encoding='utf-8')

info_path = APP / 'Info.plist'
info = plistlib.loads(info_path.read_bytes())
info.update({
    'CFBundleDisplayName': 'المطوع',
    'CFBundleDevelopmentRegion': 'ar',
    'CFBundleLocalizations': ['ar', 'en'],
    'ITSAppUsesNonExemptEncryption': False,
    'UIBackgroundModes': ['audio'],
    'UIRequiredDeviceCapabilities': ['arm64'],
    'UISupportedInterfaceOrientations': ['UIInterfaceOrientationPortrait', 'UIInterfaceOrientationLandscapeLeft',
                                         'UIInterfaceOrientationLandscapeRight'],
    'UISupportedInterfaceOrientations~ipad': ['UIInterfaceOrientationPortrait', 'UIInterfaceOrientationPortraitUpsideDown',
                                              'UIInterfaceOrientationLandscapeLeft', 'UIInterfaceOrientationLandscapeRight'],
    'CFBundleURLTypes': [{'CFBundleURLName': 'app.jawna.fawz', 'CFBundleURLSchemes': ['fawz']}],
    'NSLocationWhenInUseUsageDescription':
        'يستخدم المطوع موقعك لحساب مواقيت الصلاة واتجاه القبلة وإيجاد المساجد القريبة. '
        'Al Mutawwa uses your location to calculate prayer times and the qibla direction and to find nearby mosques.',
    'NSLocationAlwaysAndWhenInUseUsageDescription':
        'يستخدم المطوع موقعك لحساب مواقيت الصلاة واتجاه القبلة وإيجاد المساجد القريبة. '
        'Al Mutawwa uses your location to calculate prayer times and the qibla direction and to find nearby mosques.',
    'NSMicrophoneUsageDescription':
        'يستخدم المطوع الميكروفون فقط عندما تضغط «ابدأ» في التسميع ليستمع إلى تلاوتك ويقارنها بالآيات. '
        'Al Mutawwa uses the microphone only when you start a recitation check (Tasmee) to compare your recitation with the verses.',
    'NSSpeechRecognitionUsageDescription':
        'يستخدم المطوع التعرّف على الكلام عندما تضغط ميكروفون الحفظ لإظهار كلمات القرآن أثناء تلاوتك. '
        'قد يرسل النظام الصوت إلى Apple لمعالجته. '
        'Al Mutawwa uses speech recognition when you tap the memorization microphone to reveal Quran words as you recite. '
        'The system may send audio to Apple for processing.',
    'NSAlarmKitUsageDescription':
        'يرنّ منبّه الاستيقاظ بصوت عالٍ مثل منبّه الساعة حتى تُكمل المهمة. '
        'Your wake-up alarm rings loud like the Clock alarm until you finish the mission.',
    'NSCameraUsageDescription':
        'يستخدم المطوع الكاميرا فقط في «القبلة بالكاميرا» لعرض اتجاه القبلة فوق صورة الكاميرا. لا تُسجَّل الصورة ولا تُرسل. '
        'Al Mutawwa uses the camera only in Camera Qibla to show the qibla direction over the live camera picture. Nothing is recorded or sent.',
    'NSMotionUsageDescription':
        'يستخدم المطوع البوصلة والحركة لعرض اتجاه القبلة وعدّاد السبحة بالهزّ. '
        'Al Mutawwa uses the compass and motion to point you to the qibla and for shake-to-count tasbih.',
})
info.pop('UIRequiresFullScreen', None)
info['UIBackgroundModes'] = sorted(set(info.get('UIBackgroundModes', [])) | {'fetch'})
info['NSSupportsLiveActivities'] = True
info['BGTaskSchedulerPermittedIdentifiers'] = sorted(set(info.get('BGTaskSchedulerPermittedIdentifiers', [])) | {'app.jawna.fawz.device-sync'})
info_path.write_bytes(plistlib.dumps(info, sort_keys=True))

pbx = PBX.read_text(encoding='utf-8')
entries = [
    ('FawzNative.swift', 'FA0000000000000000000001', 'FA0000000000000000000101', 'Sources', 'sourcecode.swift'),
    ('PrivacyInfo.xcprivacy', 'FA0000000000000000000002', 'FA0000000000000000000102', 'Resources', 'text.xml'),
    ('FawzIslamPlugin.swift', 'FA0000000000000000000003', 'FA0000000000000000000103', 'Sources', 'sourcecode.swift'),
    ('IslamSettings.swift', 'FA0000000000000000000004', 'FA0000000000000000000104', 'Sources', 'sourcecode.swift'),
    ('FawzOffline.swift', 'FA0000000000000000000005', 'FA0000000000000000000105', 'Sources', 'sourcecode.swift'),
    ('FawzAsr.swift', 'FA0000000000000000000006', 'FA0000000000000000000106', 'Sources', 'sourcecode.swift'),
    ('WidgetStore.swift', 'FA0000000000000000000007', 'FA0000000000000000000107', 'Sources', 'sourcecode.swift'),
    ('ToolLinks.swift', 'FA0000000000000000000008', 'FA0000000000000000000108', 'Sources', 'sourcecode.swift'),
    ('FawzMaps.swift', 'FA0000000000000000000009', 'FA0000000000000000000109', 'Sources', 'sourcecode.swift'),
    ('FawzBlockerPlugin.swift', 'FA0000000000000000000091', 'FA0000000000000000000191', 'Sources', 'sourcecode.swift'),
    ('FawzDnsPlugin.swift', 'FA0000000000000000000092', 'FA0000000000000000000192', 'Sources', 'sourcecode.swift'),
    ('FawzCtc.swift', 'FA0000000000000000000093', 'FA0000000000000000000193', 'Sources', 'sourcecode.swift'),
    ('fawz-ctc.onnx', 'FA0000000000000000000094', 'FA0000000000000000000194', 'Resources', 'file'),
    ('extra-content.json', 'FA0000000000000000000090', 'FA0000000000000000000190', 'Resources', 'text.json'),
    ('FawzQuickPlugin.swift', 'FA0000000000000000000095', 'FA0000000000000000000195', 'Sources', 'sourcecode.swift'),
    ('FawzLoudAlarm.swift', 'FA0000000000000000000098', 'FA0000000000000000000198', 'Sources', 'sourcecode.swift'),
    ('QuickControls.swift', 'FA0000000000000000000096', 'FA0000000000000000000196', 'Sources', 'sourcecode.swift'),
    ('QuickControls.xcstrings', 'FA0000000000000000000097', 'FA0000000000000000000197', 'Resources', 'text.json.xcstrings'),
    ('FawzActions.swift', 'FA0000000000000000000A01', 'FA0000000000000000000B01', 'Sources', 'sourcecode.swift'),
    ('FawzLive.swift', 'FA0000000000000000000A05', 'FA0000000000000000000B05', 'Sources', 'sourcecode.swift'),
    ('MaghribActivity.swift', 'FA0000000000000000000A06', 'FA0000000000000000000B06', 'Sources', 'sourcecode.swift'),
    ('FawzShortcuts.swift', 'FA0000000000000000000A02', 'FA0000000000000000000B02', 'Sources', 'sourcecode.swift'),
    ('FawzShortcuts.xcstrings', 'FA0000000000000000000A04', 'FA0000000000000000000B04', 'Resources', 'text.json.xcstrings'),
] + [(s, 'FA00000000000000000000%02d' % (10 + i), 'FA00000000000000000001%02d' % (10 + i), 'Resources', 'audio.wav') for i, s in enumerate(SOUNDS)]
for name, ref, bf, phase, kind in entries:
    if name == 'fawz-ctc.onnx' and not HAVE_CTC:
        continue
    if f'/* {name} */ = {{isa = PBXFileReference' in pbx:
        continue
    pbx = pbx.replace('/* End PBXBuildFile section */',
                      f'\t\t{bf} /* {name} in {phase} */ = {{isa = PBXBuildFile; fileRef = {ref} /* {name} */; }};\n/* End PBXBuildFile section */', 1)
    pbx = pbx.replace('/* End PBXFileReference section */',
                      f'\t\t{ref} /* {name} */ = {{isa = PBXFileReference; lastKnownFileType = {kind}; path = {name}; sourceTree = "<group>"; }};\n/* End PBXFileReference section */', 1)
    pbx = re.sub(r'(\n(\t+)504EC3071FED79650016851F /\* AppDelegate\.swift \*/,)', lambda m: f'{m.group(1)}\n{m.group(2)}{ref} /* {name} */,', pbx, count=1)
    anchor = '504EC3081FED79650016851F /* AppDelegate.swift in Sources */,' if phase == 'Sources' else '50B271D11FEDC1A000F3C39B /* public in Resources */,'
    pbx = re.sub(r'(\n(\t+)' + re.escape(anchor) + ')', lambda m: f'{m.group(1)}\n{m.group(2)}{bf} /* {name} in {phase} */,', pbx, count=1)
if '/* AppShortcuts.strings */ = {isa = PBXVariantGroup' not in pbx:
    _vg, _vb, _ve, _va = 'FA0000000000000000000A03', 'FA0000000000000000000B03', 'FA0000000000000000000C03', 'FA0000000000000000000C04'
    pbx = pbx.replace('/* End PBXBuildFile section */',
        f'\t\t{_vb} /* AppShortcuts.strings in Resources */ = {{isa = PBXBuildFile; fileRef = {_vg} /* AppShortcuts.strings */; }};\n/* End PBXBuildFile section */', 1)
    pbx = pbx.replace('/* End PBXFileReference section */',
        f'\t\t{_ve} /* en */ = {{isa = PBXFileReference; lastKnownFileType = text.plist.strings; name = en; path = en.lproj/AppShortcuts.strings; sourceTree = "<group>"; }};\n'
        f'\t\t{_va} /* ar */ = {{isa = PBXFileReference; lastKnownFileType = text.plist.strings; name = ar; path = ar.lproj/AppShortcuts.strings; sourceTree = "<group>"; }};\n/* End PBXFileReference section */', 1)
    assert '/* End PBXVariantGroup section */' in pbx
    pbx = pbx.replace('/* End PBXVariantGroup section */',
        f'\t\t{_vg} /* AppShortcuts.strings */ = {{\n\t\t\tisa = PBXVariantGroup;\n\t\t\tchildren = (\n\t\t\t\t{_ve} /* en */,\n\t\t\t\t{_va} /* ar */,\n\t\t\t);\n'
        f'\t\t\tname = AppShortcuts.strings;\n\t\t\tsourceTree = "<group>";\n\t\t}};\n/* End PBXVariantGroup section */', 1)
    pbx = re.sub(r'(\n(\t+)504EC3071FED79650016851F /\* AppDelegate\.swift \*/,)', lambda m: f'{m.group(1)}\n{m.group(2)}{_vg} /* AppShortcuts.strings */,', pbx, count=1)
    pbx = re.sub(r'(\n(\t+)' + re.escape('50B271D11FEDC1A000F3C39B /* public in Resources */,') + ')', lambda m: f'{m.group(1)}\n{m.group(2)}{_vb} /* AppShortcuts.strings in Resources */,', pbx, count=1)
    pbx = re.sub(r'(knownRegions = \(\n(\t+)en,\n)', lambda m: m.group(1) + ('' if re.search(r'knownRegions = \([^)]*\bar,', pbx) else m.group(2) + 'ar,\n'), pbx, count=1)
    assert pbx.count(_vb) == 2 and pbx.count(_vg) >= 3, 'AppShortcuts.strings not wired'
pbx = re.sub(r'MARKETING_VERSION = [^;]+;', 'MARKETING_VERSION = 1.2.2;', pbx)
pbx = re.sub(r'CURRENT_PROJECT_VERSION = [^;]+;', 'CURRENT_PROJECT_VERSION = 25;', pbx)
pbx = re.sub(r'TARGETED_DEVICE_FAMILY = "?(?:1|2|1,2)"?;', 'TARGETED_DEVICE_FAMILY = "1,2";', pbx)
PBX.write_text(pbx, encoding='utf-8')
print('iOS project patched:', ', '.join(e[0] for e in entries))


_spm = ROOT / 'ios' / 'App' / 'CapApp-SPM' / 'Package.swift'
if _spm.exists():
    _st = _spm.read_text(encoding='utf-8')
    assert 'CapgoCapacitorUpdater' in _st, 'cap sync did not add CapgoCapacitorUpdater'
    _m = re.search(r'name: "CapgoCapacitorUpdater", path: "([^"]+)"', _st)
    assert _m, 'CapgoCapacitorUpdater path not found in Package.swift'
    _cp = (_spm.parent / _m.group(1) / 'Package.swift').resolve()
    _ct = _cp.read_text(encoding='utf-8')
    _ct2 = re.sub(r',\s*\.testTarget\((?:[^()]|\([^()]*\))*\)', '', _ct)
    if _ct2 != _ct:
        _cp.chmod(0o644); _cp.write_text(_ct2, encoding='utf-8')
    assert 'testTarget' not in _ct2, 'Capgo testTarget still in ' + str(_cp)
print('iOS: live web updater kept (fawziosota).')


if _spm.exists():
    import hashlib as _hl, urllib.request as _ur, zipfile as _zf, io as _io, shutil as _sh
    _ort = ROOT / 'native' / 'onnxruntime-swift-package-manager'
    _xcf = _ort / 'onnxruntime.xcframework'
    if not (_xcf / 'Info.plist').exists():
        _sh.rmtree(_xcf, ignore_errors=True)
        _url = 'https://github.com/csukuangfj/onnxruntime-libs/releases/download/v1.23.2/onnxruntime-ios-static-xcframework-1.23.2.zip'
        _sum = '5fd8c960f88b52a1391a3069cf296f9c0d19d07d22fddb3ffb93fe47afff36fb'
        _b = _ur.urlopen(_url, timeout=300).read()
        assert _hl.sha256(_b).hexdigest() == _sum, 'onnxruntime xcframework zip checksum mismatch'
        _pre = 'onnxruntime-ios-static-xcframework-1.23.2/onnxruntime.xcframework/'
        _libs = []
        with _zf.ZipFile(_io.BytesIO(_b)) as _z:
            _src = plistlib.loads(_z.read(_pre + 'Info.plist'))
            for _e in _src['AvailableLibraries']:
                _id = _e['LibraryIdentifier']; _fw = _pre + _id + '/onnxruntime.framework/'
                (_xcf / _id / 'Headers' / 'onnxruntime').mkdir(parents=True, exist_ok=True)
                (_xcf / _id / 'libonnxruntime.a').write_bytes(_z.read(_fw + 'onnxruntime'))
                for _n in _z.namelist():
                    if _n.startswith(_fw + 'Headers/') and _n.endswith('.h'):
                        (_xcf / _id / 'Headers' / 'onnxruntime' / _n.rsplit('/', 1)[1]).write_bytes(_z.read(_n))
                _l = {k: v for k, v in _e.items() if k not in ('BinaryPath', 'LibraryPath')}
                _l.update({'BinaryPath': 'libonnxruntime.a', 'LibraryPath': 'libonnxruntime.a', 'HeadersPath': 'Headers'})
                _libs.append(_l)
        (_xcf / 'Info.plist').write_bytes(plistlib.dumps({'AvailableLibraries': _libs, 'CFBundlePackageType': 'XFWK',
                                                          'XCFrameworkFormatVersion': '1.0'}))
    assert (_xcf / 'Info.plist').exists(), 'onnxruntime.xcframework missing'
    _t = _spm.read_text(encoding='utf-8')
    _t = re.sub(r'\.package\(url: "https://github.com/[^"]+/onnxruntime-swift-package-manager"[^)]*\)',
                '.package(path: "../../../native/onnxruntime-swift-package-manager")', _t)
    if 'onnxruntime-swift-package-manager' not in _t:
        _t = _t.replace('    dependencies: [\n',
                        '    dependencies: [\n        .package(path: "../../../native/onnxruntime-swift-package-manager"),\n', 1)
        _t = _t.replace('            dependencies: [\n',
                        '            dependencies: [\n                .product(name: "onnxruntime", package: "onnxruntime-swift-package-manager"),\n', 1)
        assert _t.count('onnxruntime-swift-package-manager') == 2, 'CapApp-SPM anchors for onnxruntime not found'
    _spm.write_text(_t, encoding='utf-8')
    print('iOS: ONNX Runtime wired (fawz-tasmeefast)')


import os as _os
_IOS_MIN = '16.4'
if _os.environ.get('FAWZ_NO_ASR') != '1':
    if _spm.exists():
        _t = _spm.read_text(encoding='utf-8')
        if 'FawzAsrKit' not in _t:
            _t = _t.replace('    dependencies: [\n',
                            '    dependencies: [\n        .package(name: "FawzAsrKit", path: "../../../native/asr"),\n', 1)
            _t = _t.replace('            dependencies: [\n',
                            '            dependencies: [\n                .product(name: "FawzAsrCore", package: "FawzAsrKit"),\n', 1)
        _t = re.sub(r'platforms: \[\.iOS\([^\]]*\)\]', 'platforms: [.iOS("%s")]' % _IOS_MIN, _t)
        assert _t.count('FawzAsrKit') == 2 and ('.iOS("%s")' % _IOS_MIN) in _t, 'CapApp-SPM anchors for FawzAsrKit not found'
        _spm.write_text(_t, encoding='utf-8')
    pbx = PBX.read_text(encoding='utf-8')
    pbx = re.sub(r'IPHONEOS_DEPLOYMENT_TARGET = 1[0-6](\.[0-9])?;', 'IPHONEOS_DEPLOYMENT_TARGET = %s;' % _IOS_MIN, pbx)
    PBX.write_text(pbx, encoding='utf-8')
    print('iOS: on-device ASR (FawzAsrKit) wired, minimum iOS', _IOS_MIN)
else:
    pbx = PBX.read_text(encoding='utf-8')
    pbx = re.sub(r'\n\t+FA0000000000000000000106 /\* FawzAsr\.swift in Sources \*/,', '', pbx)
    PBX.write_text(pbx, encoding='utf-8')
    _fn = (APP / 'FawzNative.swift').read_text(encoding='utf-8')
    _fn = re.sub(r'\n[ \t]*bridge\?\.registerPluginInstance\(FawzAsrPlugin\(\)\)[^\n]*', '', _fn)
    (APP / 'FawzNative.swift').write_text(_fn, encoding='utf-8')
    print('iOS: on-device ASR left out (FAWZ_NO_ASR=1)')


_ALT_ICONS = 'FawzIconDark FawzIconBlack FawzIconGreen FawzIconCream'
pbx = PBX.read_text(encoding='utf-8')
pbx = re.sub(r'\n\t+ASSETCATALOG_COMPILER_(?:ALTERNATE_APPICON_NAMES|INCLUDE_ALL_APPICON_ASSETS) = [^\n]*;', '', pbx)
def _alt_icons(m):
    block = m.group(0)
    if 'INFOPLIST_FILE = App/Info.plist;' not in block:
        return block
    ind = m.group(1)
    return block.replace(f'{ind}ASSETCATALOG_COMPILER_APPICON_NAME = AppIcon;\n',
                         f'{ind}ASSETCATALOG_COMPILER_ALTERNATE_APPICON_NAMES = "{_ALT_ICONS}";\n'
                         f'{ind}ASSETCATALOG_COMPILER_APPICON_NAME = AppIcon;\n'
                         f'{ind}ASSETCATALOG_COMPILER_INCLUDE_ALL_APPICON_ASSETS = YES;\n', 1)
pbx = re.sub(r'\n(\t+)ASSETCATALOG_COMPILER_APPICON_NAME = AppIcon;\n(?:\1[^\n]*\n)*?\t+\};', _alt_icons, pbx)
assert pbx.count('ASSETCATALOG_COMPILER_ALTERNATE_APPICON_NAMES') == 2, 'App target AppIcon build settings not found (fawz-themeicons)'
PBX.write_text(pbx, encoding='utf-8')
print('iOS: alternate app icons', _ALT_ICONS)

import runpy as _runpy
_runpy.run_path(str(ROOT / 'scripts' / 'wire-carplay.py'), run_name='__main__')
