// ============================================================================
// 07 - ROUTER
// ============================================================================
// the router is just a config object. this file builds it and renders it.
// the pieces:
//   <Route path="/" element={<Layout />}>  -> the shell (header + outlet)
//   index                                  -> the page at "/"
//   path="users"                           -> the users list
//   path="users/:userid"                   -> a dynamic segment
//   loader={githubInfoLoader}              -> fetch BEFORE the page renders
//   errorElement                           -> catches loader/render errors
//   path="*"                               -> 404
// ============================================================================

import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from "react-router-dom";

import Layout from "./Layout.jsx";
import Home from "./components/Home/Home.jsx";
import About from "./components/About/About.jsx";
import Contact from "./components/Contact/Contact.jsx";
import User from "./components/User/User.jsx";
import Users from "./components/Users/Users.jsx";
import Github, { githubInfoLoader } from "./components/Github/Github.jsx";
import ErrorPage from "./components/ErrorPage/ErrorPage.jsx";
import NotFound from "./components/NotFound/NotFound.jsx";

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/" element={<Layout />} errorElement={<ErrorPage />}>
      <Route index element={<Home />} />
      <Route path="about" element={<About />} />
      <Route path="contact" element={<Contact />} />
      <Route path="users" element={<Users />} />
      <Route path="users/:userid" element={<User />} />
      <Route
        path="github"
        element={<Github />}
        loader={githubInfoLoader}
      />
      <Route path="*" element={<NotFound />} />
    </Route>
  )
);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
