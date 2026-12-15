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
        guard WidgetSnapshot.write(call.getString("value") ?? "") else {
            call.reject("Не удалось обновить виджет")
            return
        }
        WidgetCenter.shared.reloadTimelines(ofKind: "Today")
        call.resolve()
    }
}
