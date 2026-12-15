require 'xcodeproj'
Dir.chdir('mobile/ios/App')
p = Xcodeproj::Project.open('App.xcodeproj')
exit if p.targets.any? { |t| t.name == 'Today' }
app = p.targets.first
app.add_file_references([p.main_group['App'].new_file('WidgetBridge.swift')])
t = p.new_target(:app_extension, 'Today', :ios, '17.0')
g = p.main_group.new_group('Today','Today')
t.add_file_references([g.new_file('Today.swift')])
%w[fire_on.png fire_off.png].each { |name| t.resources_build_phase.add_file_reference(g.new_file(name)) }
t.build_configurations.each do |c|
  c.build_settings.merge!({'PRODUCT_BUNDLE_IDENTIFIER'=>'ru.dobromath.study.Today','INFOPLIST_FILE'=>'Today/Info.plist','PRODUCT_NAME'=>'Today','SKIP_INSTALL'=>'YES','SWIFT_VERSION'=>'5.0','TARGETED_DEVICE_FAMILY'=>'1,2','APPLICATION_EXTENSION_API_ONLY'=>'YES','LD_RUNPATH_SEARCH_PATHS'=>'$(inherited) @executable_path/Frameworks @executable_path/../../Frameworks'})
end
[app,t].each do |target|
  target.build_configurations.each { |c| c.build_settings['CODE_SIGN_ENTITLEMENTS']='Study.entitlements' }
end
app.add_dependency(t)
phase=app.new_copy_files_build_phase('Embed App Extensions')
phase.dst_subfolder_spec = '13'
phase.add_file_reference(t.product_reference)
p.save
