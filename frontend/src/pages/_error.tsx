function Error({ statusCode }: { statusCode?: number }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "sans-serif",
        backgroundColor: "#f9fafb",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: "bold", color: "#1f2937" }}>
          {statusCode ?? "Error"}
        </h1>
        <p style={{ color: "#6b7280", marginTop: "1rem" }}>
          {statusCode === 404
            ? "ページが見つかりません"
            : "サーバーエラーが発生しました"}
        </p>
        <a
          href="/"
          style={{
            display: "inline-block",
            marginTop: "1.5rem",
            padding: "0.5rem 1rem",
            backgroundColor: "#2563eb",
            color: "white",
            borderRadius: "0.5rem",
            textDecoration: "none",
          }}
        >
          トップに戻る
        </a>
      </div>
    </div>
  );
}

Error.getInitialProps = ({
  res,
  err,
}: {
  res?: { statusCode: number };
  err?: { statusCode: number };
}) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 404;
  return { statusCode };
};

export default Error;
