import React from "react";

const AboutUs: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="text-4xl font-bold text-center mb-6 text-blue-700">
        🏙️ About Nagar Probaho
      </h1>

      <p className="text-lg text-gray-700 mb-6 text-center">
        <strong>Nagar Probaho</strong> is a digital platform built to enhance communication
        between citizens and local government authorities. This app allows
        residents to report urban issues such as waste management, illegal
        encroachment, drug abuse, harassment, and more — aiming to build a
        cleaner, safer, and smarter city.
      </p>

      <div className="bg-white shadow rounded-xl p-6 mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-800">🎯 Our Mission</h2>
        <p className="text-gray-600">
          To bridge the gap between citizens and local authorities by creating a
          transparent, accessible, and effective urban issue reporting system.
        </p>
      </div>

      <div className="bg-white shadow rounded-xl p-6">
        <h2 className="text-2xl font-semibold mb-4 text-gray-800">👨‍💻 About the Developers</h2>
        <ul className="list-disc list-inside text-gray-700 space-y-2">
          <li>
            <strong>Adnan al Emran Ontor</strong> – Software Engineer & Full Stack Developer,
            student of Green University of Bangladesh. Passionate about civic-tech,
            smart city innovations, and building software for social impact.
          </li>
          <li>
            <strong>Moshiur Rahman Shetu</strong> – Developer and Co-creator, student of Green
            University of Bangladesh. Focused on creating meaningful digital solutions
            to real-world problems.
          </li>
        </ul>
      </div>
    </div>
  );
};

export default AboutUs;
