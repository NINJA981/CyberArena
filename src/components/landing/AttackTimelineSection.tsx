const timelineEvents = [
  {
    id: 1,
    time: "09:41:02",
    type: "INFO",
    source: "IDS",
    message: "Automated scanner detected enumerating open ports.",
  },
  {
    id: 2,
    time: "09:42:15",
    type: "WARN",
    source: "FW",
    message: "Multiple connection attempts to port 3306 blocked from IP 192.168.1.55",
  },
  {
    id: 3,
    time: "09:43:01",
    type: "CRIT",
    source: "WAF",
    message: "SQL Injection payload detected in authentication header.",
  },
  {
    id: 4,
    time: "09:44:22",
    type: "CRIT",
    source: "DB",
    message: "Unauthorized access to users_table detected.",
  },
  {
    id: 5,
    time: "09:45:10",
    type: "INFO",
    source: "BLUE_AGENT",
    message: "Containment protocol triggered. Isolating database container.",
  },
  {
    id: 6,
    time: "09:46:00",
    type: "OK",
    source: "SYSTEM",
    message: "Database rolled back. Service restored to nominal state.",
  },
];

export function AttackTimelineSection() {
  return (
    <section className="py-24 px-6 md:px-12 bg-background border-b border-border">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-medium tracking-tight text-foreground mb-12">
          Forensic Replay.
        </h2>

        <div className="bg-surface border border-border-strong font-mono text-sm">
          {/* Header */}
          <div className="grid grid-cols-[100px_80px_100px_1fr] border-b border-border-strong bg-background p-4 text-muted-foreground uppercase tracking-wider text-xs">
            <div>Timestamp</div>
            <div>Level</div>
            <div>Source</div>
            <div>Message</div>
          </div>

          {/* Logs */}
          <div className="flex flex-col">
            {timelineEvents.map((event) => {
              const color =
                event.type === "CRIT"
                  ? "text-danger"
                  : event.type === "WARN"
                    ? "text-warning"
                    : event.type === "OK"
                      ? "text-success"
                      : "text-foreground";

              return (
                <div
                  key={event.id}
                  className="grid grid-cols-[100px_80px_100px_1fr] border-b border-border-strong last:border-0 p-4 hover:bg-background transition-colors items-start"
                >
                  <div className="text-muted-foreground">{event.time}</div>
                  <div className={`font-bold ${color}`}>{event.type}</div>
                  <div className="text-muted-foreground">{event.source}</div>
                  <div className="text-foreground leading-relaxed">{event.message}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
