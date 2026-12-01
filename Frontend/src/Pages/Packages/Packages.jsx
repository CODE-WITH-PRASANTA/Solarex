
import React from "react";
import Breadcrumb from "../../Components/Breadcrumb/Breadcrumb";
import PackagesMain from "../../Components/PackagesMain/PackagesMain";

const Packages = () => {
  return (
    <>
      {/* Breadcrumb Section */}
      <Breadcrumb title="Packages" />

      {/* Packages Page Content */}
      <section className="packages-section">


        
        <PackagesMain/>
        < PackagesOurProcess/>
      </section>
    </>
  );
};

export default Packages;
