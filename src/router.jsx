import { createBrowserRouter } from "react-router-dom";
import Layout from './Components/Layout/Layout';
import Home from './Pages/Home';
import Info from './Pages/Info';
import Plans from './Pages/Plans';
import Statistics from './Pages/Statistics';
import Budgets from './Pages/Budgets';

const myRouter = createBrowserRouter([
    {
        path: "/",
        element: <Layout />,
        children: [
            {
                path: "",
                element: <Home />,
            },   
            {
                path: "statistics",
                element: <Statistics />,
            },
            {
                path: "plans",
                element: <Plans />,
            },
            {
                path: "budgets",
                element: <Budgets />,
            },
            {
                path: "info",
                element: <Info />,
            }
        ],
    },
]);

export default myRouter;
