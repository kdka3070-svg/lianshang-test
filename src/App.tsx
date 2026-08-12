import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./routes/Home";
import Form from "./routes/Form";
import Report from "./routes/Report";
import Privacy from "./routes/Privacy";

export default function App() {
  return (
    <BrowserRouter basename="/lianshang-test">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/form" element={<Form />} />
        <Route path="/report" element={<Report />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}
