import React from 'react';
import PageMeta from '../../components/common/PageMeta';
import PageBreadcrumb from '../../components/common/PageBreadCrumb';
import ComponentCard from '../../components/common/ComponentCard';
import WeatherApp from './WeatherApp';

const WeatherPage = () => {
    return (
        <div>
            <PageMeta title="Weather Page" description="Nogor Probaho" />
            <PageBreadcrumb pageTitle="Weather" />
            <div className="space-y-6">
                <ComponentCard title="Weather Forecast "  >
                    <WeatherApp />
                </ComponentCard>
            </div>
        </div>
    );
};

export default WeatherPage;