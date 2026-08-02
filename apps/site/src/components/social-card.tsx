type SocialCardProps = {
  title: string;
  description: string;
  label: string;
};

export function SocialCard({ title, description, label }: SocialCardProps) {
  return (
    <div
      style={{
        background: "#FDFDFD",
        color: "#111318",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        padding: "72px",
        position: "relative",
        width: "100%",
      }}
    >
      <div
        style={{
          background: "#0A84FF",
          bottom: 0,
          height: "16px",
          left: 0,
          position: "absolute",
          width: "100%",
        }}
      />
      <div style={{ alignItems: "center", display: "flex", gap: "22px" }}>
        <span
          style={{ color: "#0B1F3A", fontSize: "46px", fontWeight: 800, letterSpacing: "-3px" }}
        >
          BAS
        </span>
        <span
          style={{
            borderLeft: "3px solid #0A84FF",
            color: "#66707D",
            fontSize: "22px",
            letterSpacing: "1px",
            paddingLeft: "22px",
            textTransform: "uppercase",
          }}
        >
          {label}
        </span>
      </div>
      <div
        style={{
          display: "flex",
          flex: 1,
          flexDirection: "column",
          justifyContent: "center",
          maxWidth: "1020px",
        }}
      >
        <div
          style={{
            color: "#0B1F3A",
            fontSize: "76px",
            fontWeight: 760,
            letterSpacing: "-3px",
            lineHeight: 1.04,
          }}
        >
          {title}
        </div>
        <div style={{ color: "#66707D", fontSize: "32px", lineHeight: 1.35, marginTop: "30px" }}>
          {description}
        </div>
      </div>
      <div
        style={{
          color: "#0B1F3A",
          display: "flex",
          fontSize: "23px",
          justifyContent: "space-between",
        }}
      >
        <span>Reliable skills for serious AI work.</span>
        <span>agent-skills.bespoketech.com.ng</span>
      </div>
    </div>
  );
}
