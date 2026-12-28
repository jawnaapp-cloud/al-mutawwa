#!/usr/bin/env ruby
require 'xcodeproj'

REPO = File.expand_path('..', __dir__)
PROJECT_PATH = File.join(REPO, 'ios', 'App', 'App.xcodeproj')
SRC = File.join(REPO, 'native', 'ios', 'FawzBlocker')
REL = '../../native/ios/FawzBlocker' # relative to ios/App
BUNDLE = 'app.jawna.fawz.blocker'

%w[ContentBlockerRequestHandler.swift Info.plist FawzBlocker.entitlements PrivacyInfo.xcprivacy blockerList.json].each do |f|
  abort("Missing #{File.join(SRC, f)}") unless File.file?(File.join(SRC, f))
end
project = Xcodeproj::Project.open(PROJECT_PATH)
app = project.targets.find { |t| t.name == 'App' } or abort('App target not found')
if project.targets.any? { |t| t.name == 'FawzBlocker' }
  puts 'FawzBlocker is already in the project.'
  exit 0
end

rel = app.build_configurations.find { |c| c.name == 'Release' } || app.build_configurations.first
version = rel.build_settings['MARKETING_VERSION'] || '1.0.0'
build = rel.build_settings['CURRENT_PROJECT_VERSION'] || '1'
ios_min = rel.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] || '16.4'

blocker = project.new_target(:app_extension, 'FawzBlocker', :ios, ios_min, nil, :swift)
blocker.build_configurations.each do |c|
  c.build_settings.merge!(
    'PRODUCT_BUNDLE_IDENTIFIER' => BUNDLE,
    'PRODUCT_NAME' => '$(TARGET_NAME)',
    'INFOPLIST_FILE' => "#{REL}/Info.plist",
    'GENERATE_INFOPLIST_FILE' => 'NO',
    'CODE_SIGN_ENTITLEMENTS' => "#{REL}/FawzBlocker.entitlements",
    'CODE_SIGN_STYLE' => 'Automatic',
    'CURRENT_PROJECT_VERSION' => build,
    'MARKETING_VERSION' => version,
    'SDKROOT' => 'iphoneos',
    'IPHONEOS_DEPLOYMENT_TARGET' => ios_min,
    'TARGETED_DEVICE_FAMILY' => '1,2',
    'SWIFT_VERSION' => '5.0',
    'APPLICATION_EXTENSION_API_ONLY' => 'YES',
    'SKIP_INSTALL' => 'YES',
    'LD_RUNPATH_SEARCH_PATHS' => ['$(inherited)', '@executable_path/Frameworks', '@executable_path/../../Frameworks'],
  )
  c.build_settings['SWIFT_ACTIVE_COMPILATION_CONDITIONS'] = c.name == 'Debug' ? 'DEBUG' : ''
end

group = project.main_group.new_group('FawzBlocker', REL)
ref = ->(name) { group.new_reference(name) }
blocker.add_file_references([ref.call('ContentBlockerRequestHandler.swift')])
blocker.add_resources([ref.call('blockerList.json'), ref.call('PrivacyInfo.xcprivacy')])
%w[Info.plist FawzBlocker.entitlements LICENSES.txt].each { |f| ref.call(f) if File.file?(File.join(SRC, f)) }

dest = Xcodeproj::Constants::COPY_FILES_BUILD_PHASE_DESTINATIONS
phase = app.copy_files_build_phases.find { |p| p.name == 'Embed Foundation Extensions' } ||
        app.new_copy_files_build_phase('Embed Foundation Extensions').tap { |p| p.dst_subfolder_spec = dest[:plug_ins]; p.dst_path = '' }
file = phase.add_file_reference(blocker.product_reference, true)
file.settings = { 'ATTRIBUTES' => ['RemoveHeadersOnCopy'] }
app.add_dependency(blocker)

project.save
puts "Added FawzBlocker (#{BUNDLE}, iOS #{ios_min}+, version #{version} (#{build})) embedded in App/PlugIns."
