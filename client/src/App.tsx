import { Switch, Route } from "wouter";
import { Layout } from "@/components/layout";
import Home from "@/pages/home";
import WorkPage from "@/pages/work";
import ProjectPage from "@/pages/project";
import JourneyPage from "@/pages/journey";
import ToolkitPage from "@/pages/toolkit";
import ContactPage from "@/pages/contact";
import NotFound from "@/pages/not-found";

export default function App() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/work" component={WorkPage} />
        <Route path="/work/:id" component={ProjectPage} />
        <Route path="/journey" component={JourneyPage} />
        <Route path="/toolkit" component={ToolkitPage} />
        <Route path="/contact" component={ContactPage} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}
