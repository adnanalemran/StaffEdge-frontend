import React from 'react';
import PageMeta from '../../components/common/PageMeta';
import PageBreadcrumb from '../../components/common/PageBreadCrumb';
import ComponentCard from '../../components/common/ComponentCard';
import HelpInfo from './HelpInfo';

const HelpInfoPage = () => {
    return (
        <div>
            <PageMeta title="Help Info Page" description="Nogor Probaho" />
            <PageBreadcrumb pageTitle="Help & Emergency Contacts" />
            <div className="space-y-6">
                <ComponentCard title="Help Info Page "  >
                    <HelpInfo />
                </ComponentCard>
            </div>
        </div>
    );
};

export default HelpInfoPage;