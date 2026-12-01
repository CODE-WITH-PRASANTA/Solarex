
import React from "react";
import Breadcrumb from "../../Components/Breadcrumb/Breadcrumb";
import FaqMain from "../../Components/FaqMain/FaqMain";

const Faq = () => {
  return (
    <>
      {/* Breadcrumb Section */}
      <Breadcrumb title="FAQ" />

      {/* FAQ Page Content */}
      <section className="faq-section">
        <FaqMain />
      </section>
    </>
  );
};

export default Faq;
