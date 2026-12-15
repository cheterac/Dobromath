require 'xcodeproj'
Dir.chdir('mobile/ios/App')
p = Xcodeproj::Project.open('App.xcodeproj')
app = p.targets.first
t=p.targets.find { |v| v.name == 'Smoke' }
unless t
 t=p.new_target(:ui_test_bundle,'Smoke',:ios,'17.0')
 t.add_file_references([p.main_group.new_file('Smoke.swift')])
 t.add_dependency(app)
 t.build_configurations.each { |c| c.build_settings.merge!({'TEST_TARGET_NAME'=>'App','GENERATE_INFOPLIST_FILE'=>'YES','PRODUCT_BUNDLE_IDENTIFIER'=>'ru.dobromath.study.smoke','PRODUCT_NAME'=>'Smoke','SWIFT_VERSION'=>'5.0','TARGETED_DEVICE_FAMILY'=>'1,2'}) }
 p.save
end
scheme=Xcodeproj::XCScheme.new
scheme.configure_with_targets(app,t,launch_target:true)
scheme.save_as(p.path,'Smoke')
main = Xcodeproj::XCScheme.new
main.configure_with_targets(app,nil,launch_target:true)
main.save_as(p.path,'App')
