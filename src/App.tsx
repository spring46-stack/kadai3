function App() {
  return (
    <main className="welcome">
      <div className="welcome__card">
        <p className="welcome__eyebrow">MVP 1 · 開発環境</p>
        <h1>開発を始めましょう</h1>
        <p className="welcome__description">
          React、TypeScript、Vite の準備ができました。
          <br />
          ここからアプリケーションを作っていきましょう。
        </p>
        <div className="welcome__stack" aria-label="利用技術">
          <span>React</span>
          <span>TypeScript</span>
          <span>Vite</span>
          <span>Firebase Hosting</span>
        </div>
      </div>
    </main>
  );
}

export default App;
