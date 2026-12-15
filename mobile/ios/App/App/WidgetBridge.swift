import Capacitor
import WidgetKit

class StudyController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(StudyWidget())
    }
}
@objc(StudyWidget)
class StudyWidget: CAPPlugin, CAPBridgedPlugin {
    let identifier = "StudyWidget"
    let jsName = "StudyWidget"
    let pluginMethods: [CAPPluginMethod] = [CAPPluginMethod(name: "sync", returnType: CAPPluginReturnPromise)]
    @objc func sync(_ call: CAPPluginCall) {
        let group = UserDefaults(suiteName: "group.ru.dobromath.study")
        let value = call.getString("value") ?? ""
        if value.isEmpty { group?.removeObject(forKey: "snapshot") }
        else { group?.set(value, forKey: "snapshot") }
        WidgetCenter.shared.reloadTimelines(ofKind: "Today")
        call.resolve()
    }
}
