import SwiftUI
import WidgetKit

struct Snapshot: Decodable {
    let days, selected, title, detail, goal: String
    let lit, finished: Bool
    let updated: Double
}

struct Entry: TimelineEntry {
    let date: Date
    let data: Snapshot?
}

struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> Entry { Entry(date: Date(), data: nil) }
    func current() -> Entry {
        let text = UserDefaults(suiteName: "group.ru.dobromath.study")?.string(forKey:"snapshot") ?? ""
        return Entry(date: Date(), data: try? JSONDecoder().decode(Snapshot.self, from: Data(text.utf8)))
    }
    func getSnapshot(in context: Context, completion: @escaping (Entry) -> Void) { completion(current()) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> Void) {
        completion(Timeline(entries: [current()], policy: .after(Date().addingTimeInterval(1800))))
    }
}
struct TodayView: View {
    @Environment(\.widgetFamily) var family
    let entry: Entry
    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            if let d = entry.data {
                HStack {
                    Image(d.lit ? "fire_on" : "fire_off").resizable().scaledToFit().frame(width: 23, height: 27)
                        .accessibilityLabel(d.selected + (d.lit ? " пройдено" : " не пройдено"))
                    Text(d.days).bold()
                }
                Text("Цель · " + d.goal).font(.headline)
                if family == .systemMedium || d.finished { Text(d.title).font(.subheadline.bold()) }
                if family == .systemMedium { Text(d.detail + "  →  Продолжить").font(.caption) }
            } else {
                Text("Dobromath").bold()
                Text("Открой приложение и выбери цель").font(.caption)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .foregroundStyle(Color(red: 0.1, green: 0.1, blue: 0.07))
        .containerBackground(Color(red: 1, green: 0.96, blue: 0.8), for: .widget)
        .widgetURL(URL(string: entry.data == nil ? "dobromath://plan" : "dobromath://today"))
    }
}
@main
struct TodayWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "Today", provider: Provider()) { TodayView(entry: $0) }
            .configurationDisplayName("Dobromath")
            .description("Цель дня и следующее занятие")
            .supportedFamilies([.systemSmall, .systemMedium])
    }
}
