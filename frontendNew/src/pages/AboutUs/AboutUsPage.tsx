 
import PageMeta from '../../components/common/PageMeta';
import PageBreadcrumb from '../../components/common/PageBreadCrumb';
import ComponentCard from '../../components/common/ComponentCard';
import AboutUs from './AboutUs';

const AboutUsPage = () => {
    return (
        <div>
            <PageMeta title="Help Info Page" description="Nogor Probaho" />
            <PageBreadcrumb pageTitle="🏙️ About Nagar Probaho" />
            <div className="space-y-6">
                <ComponentCard title=" About "  >
                    <AboutUs />
                </ComponentCard>
            </div>
        </div>
    );
};

export default AboutUsPage;