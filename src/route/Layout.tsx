import { Outlet } from 'react-router-dom';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import ToastContainer from '../components/common/ToastContainer';

function Layout() {
    return (
        <div className="d-flex flex-column min-vh-100">
            <Header />

            <main className="container py-4 flex-grow-1">
                <Outlet />
            </main>

            <Footer />

            <ToastContainer />
        </div>
    );
}

export default Layout;