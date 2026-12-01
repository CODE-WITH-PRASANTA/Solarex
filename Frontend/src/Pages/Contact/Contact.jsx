
import React from "react";
import Breadcrumb from "../../Components/Breadcrumb/Breadcrumb";
import ContactMain from "../../Components/ContactMain/ContactMain";

const Contact = () => {
  return (
    <>
      {/* Breadcrumb Section */}
      <Breadcrumb title="Contact Us" />

      {/* Contact Page Content */}
      <section className="contact-section">
        <ContactMain />
      </section>
    </>
  );
};

export default Contact;
