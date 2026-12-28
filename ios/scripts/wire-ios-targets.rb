#!/usr/bin/env ruby
require 'xcodeproj'

REPO = File.expand_path('..', __dir__)
PROJECT_PATH = File.join(REPO, 'ios', 'App', 'App.xcodeproj')
SRC = File.join(REPO, 'native', 'ios', 'FawzIslam')
REL = '../../native/ios/FawzIslam' # relative to ios/App (the project folder)
APP_ID = 'app.jawna.fawz'

abort("Missing #{SRC}") unless File.directory?(SRC)
project = Xcodeproj::Project.open(PROJECT_PATH)
app = project.targets.find { |t| t.name == 'App' } or abort('App target not found')

app.build_configurations.each do |c|
  c.build_settings['CODE_SIGN_ENTITLEMENTS'] = "#{REL}/App/App.entitlements"
end

app_release = app.build_configurations.find { |c| c.name == 'Release' } || app.build_configurations.first
version = app_release.build_settings['MARKETING_VERSION'] || '1.0.0'
build = app_release.build_settings['CURRENT_PROJECT_VERSION'] || '1'

group = project.main_group.groups.find { |g| g.display_name == 'FawzIslam' } || project.main_group.new_group('FawzIslam', REL)
files = {}
add = lambda do |relative|
  files[relative] ||= begin
    parts = relative.split('/')
    g = parts[0..-2].reduce(group) { |acc, name| acc.children.find { |c| c.isa == 'PBXGroup' && c.display_name == name } || acc.new_group(name, name) }
    g.files.find { |f| f.path == parts.last } || g.new_reference(parts.last)
  end
end

swift_in = lambda do |dir|
  Dir.glob(File.join(SRC, dir, '**', '*.swift')).sort.map { |path| path.sub(SRC + '/', '') }
end

def add_prayer_model_headers(project)
  project.targets.select { |target| %w[FawzWidgets FawzWatch FawzWatchWidgets].include?(target.name) }.each do |target|
    target.build_configurations.each do |config|
      paths = Array(config.build_settings['SWIFT_INCLUDE_PATHS'] || '$(inherited)')
      config.build_settings['SWIFT_INCLUDE_PATHS'] = (paths + ['$(SRCROOT)/../../native/ios/FawzIslam/Shared/CPrayer']).uniq
    end
  end
end

if (widgets = project.targets.find { |t| t.name == 'FawzWidgets' })
  shared = swift_in.call('Shared')
  { 'FawzWidgets' => 'Widgets', 'FawzWatch' => 'Watch', 'FawzWatchWidgets' => 'WatchWidgets' }.each do |name, dir|
    target = project.targets.find { |t| t.name == name }
    next unless target
    refs = (shared + swift_in.call(dir)).map { |s| add.call(s) }
    target.add_file_references(refs - target.source_build_phase.files_references)
  end
  catalog = add.call('Shared/Resources/QuickControls.xcstrings')
  widgets.add_resources([catalog]) unless widgets.resources_build_phase.files_references.include?(catalog)
  add_prayer_model_headers(project)
project.save
  puts 'Fawz widget/watch sources, control localization and App entitlements ensured.'
  exit 0
end

configure = lambda do |target, settings|
  target.build_configurations.each do |config|
    config.build_settings.merge!(settings)
    config.build_settings['SWIFT_ACTIVE_COMPILATION_CONDITIONS'] = config.name == 'Debug' ? 'DEBUG' : ''
  end
end

common = {
  'CODE_SIGN_STYLE' => 'Automatic',
  'CURRENT_PROJECT_VERSION' => build,
  'MARKETING_VERSION' => version,
  'GENERATE_INFOPLIST_FILE' => 'YES',
  'PRODUCT_NAME' => '$(TARGET_NAME)',
  'SWIFT_VERSION' => '5.0',
  'SWIFT_EMIT_LOC_STRINGS' => 'YES',
  'ENABLE_PREVIEWS' => 'YES',
  'SKIP_INSTALL' => 'YES',
}

widgets = project.new_target(:app_extension, 'FawzWidgets', :ios, '17.0', nil, :swift)
configure.call(widgets, common.merge(
  'PRODUCT_BUNDLE_IDENTIFIER' => "#{APP_ID}.widgets",
  'INFOPLIST_FILE' => "#{REL}/Widgets/Info.plist",
  'CODE_SIGN_ENTITLEMENTS' => "#{REL}/Widgets/FawzWidgets.entitlements",
  'SDKROOT' => 'iphoneos',
  'IPHONEOS_DEPLOYMENT_TARGET' => '17.0',
  'TARGETED_DEVICE_FAMILY' => '1,2', # fawz-ipad: universal host app, widgets on iPad home screen too
  'APPLICATION_EXTENSION_API_ONLY' => 'YES',
  'LD_RUNPATH_SEARCH_PATHS' => ['$(inherited)', '@executable_path/Frameworks', '@executable_path/../../Frameworks'],
))

watch = project.new_target(:application, 'FawzWatch', :watchos, '10.0', nil, :swift)
configure.call(watch, common.merge(
  'PRODUCT_BUNDLE_IDENTIFIER' => "#{APP_ID}.watchkitapp",
  'INFOPLIST_FILE' => "#{REL}/Watch/Info.plist",
  'INFOPLIST_KEY_WKCompanionAppBundleIdentifier' => APP_ID,
  'CODE_SIGN_ENTITLEMENTS' => "#{REL}/Watch/FawzWatch.entitlements",
  'ASSETCATALOG_COMPILER_APPICON_NAME' => 'AppIcon',
  'SDKROOT' => 'watchos',
  'WATCHOS_DEPLOYMENT_TARGET' => '10.0',
  'TARGETED_DEVICE_FAMILY' => '4',
  'LD_RUNPATH_SEARCH_PATHS' => ['$(inherited)', '@executable_path/Frameworks'],
))

watch_widgets = project.new_target(:app_extension, 'FawzWatchWidgets', :watchos, '10.0', nil, :swift)
configure.call(watch_widgets, common.merge(
  'PRODUCT_BUNDLE_IDENTIFIER' => "#{APP_ID}.watchkitapp.widgets",
  'INFOPLIST_FILE' => "#{REL}/WatchWidgets/Info.plist",
  'CODE_SIGN_ENTITLEMENTS' => "#{REL}/WatchWidgets/FawzWatchWidgets.entitlements",
  'SDKROOT' => 'watchos',
  'WATCHOS_DEPLOYMENT_TARGET' => '10.0',
  'TARGETED_DEVICE_FAMILY' => '4',
  'APPLICATION_EXTENSION_API_ONLY' => 'YES',
  'LD_RUNPATH_SEARCH_PATHS' => ['$(inherited)', '@executable_path/Frameworks', '@executable_path/../../Frameworks'],
))

shared = swift_in.call('Shared')
{
  widgets => shared + swift_in.call('Widgets'),
  watch => shared + swift_in.call('Watch'),
  watch_widgets => shared + swift_in.call('WatchWidgets'),
}.each do |target, sources|
  abort("No Swift sources for #{target.name}") if sources.empty?
  target.add_file_references(sources.map { |s| add.call(s) })
end
widgets.add_resources([add.call('Shared/WidgetKit/daily-content.json')])
widgets.add_resources([add.call('Shared/WidgetKit/extra-content.json')])
widgets.add_resources([add.call('Shared/Resources/QuickControls.xcstrings')])
art = Dir.glob(File.join(SRC, 'Widgets', 'Art', '*.jpg')).sort.map { |path| path.sub(SRC + '/', '') }
abort('No widget pictures in Widgets/Art') if art.empty?
widgets.add_resources(art.map { |f| add.call(f) })
sky = Dir.glob(File.join(SRC, 'Widgets', 'Sky', '*.{png,jpg,jpeg}')).sort.map { |path| path.sub(SRC + '/', '') }
widgets.add_resources(sky.map { |f| add.call(f) }) unless sky.empty?
watch.add_resources([add.call('Watch/Assets.xcassets')])
%w[App/App.entitlements Widgets/Info.plist Widgets/FawzWidgets.entitlements Watch/Info.plist Watch/FawzWatch.entitlements
   WatchWidgets/Info.plist WatchWidgets/FawzWatchWidgets.entitlements Shared/Core/Adhan/LICENSE].each { |f| add.call(f) }

embed = lambda do |parent, child, name, spec, path = ''|
  phase = parent.new_copy_files_build_phase(name)
  phase.dst_subfolder_spec = spec
  phase.dst_path = path
  file = phase.add_file_reference(child.product_reference, true)
  file.settings = { 'ATTRIBUTES' => ['RemoveHeadersOnCopy'] }
  parent.add_dependency(child)
end

dest = Xcodeproj::Constants::COPY_FILES_BUILD_PHASE_DESTINATIONS
embed.call(app, widgets, 'Embed Foundation Extensions', dest[:plug_ins])
embed.call(app, watch, 'Embed Watch Content', dest[:products_directory], '$(CONTENTS_FOLDER_PATH)/Watch')
embed.call(watch, watch_widgets, 'Embed Foundation Extensions', dest[:plug_ins])

add_prayer_model_headers(project)
project.save
puts "Added FawzWidgets, FawzWatch and FawzWatchWidgets (#{APP_ID}.*, version #{version} (#{build})) and App entitlements."
