import Container from "./Container";

function Layout({ children }) {
  return (
    <div className="app-layout">
      <Container>{children}</Container>
    </div>
  );
}

export default Layout;