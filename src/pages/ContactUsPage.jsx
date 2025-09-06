import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  MessageSquare,
  ArrowRight,
  CheckCircle,
  User,
  AtSign,
  Edit3,
} from "lucide-react";

const ContactUsPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate form submission
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      setFormData({
        name: "",
        email: "",
        subject: "",
        message: "",
      });
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section with Background */}
      <section className="relative bg-slate-900 py-32">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0">
          <img
            src="src/assets/books.jpg"
            alt="Library Background"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-slate-900/70"></div>
        </div>

        {/* Content */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h1 className="text-5xl font-bold mb-6">Contact</h1>
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto leading-relaxed">
            Large online bookstores offer used books for sale, too. Individuals
            wishing to sell their used Books
          </p>

          {/* Breadcrumb */}
          <div className="flex items-center justify-center space-x-3 text-slate-300">
            <a href="/" className="hover:text-amber-400 transition-colors">
              Homepage
            </a>
            <ArrowRight className="h-4 w-4" />
            <span className="text-amber-400">Contact</span>
          </div>
        </div>
      </section>

      {/* Contact Information Cards */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            {/* Call Us */}
            <div className="text-center group">
              <div className="relative mb-8">
                <div className="w-24 h-24 mx-auto bg-amber-100 rounded-full flex items-center justify-center group-hover:bg-amber-500 transition-all duration-500">
                  <Phone className="h-12 w-12 text-amber-500 group-hover:text-white transition-colors duration-500" />
                </div>
                {/* Animated circles */}
                <div className="absolute inset-0 w-24 h-24 mx-auto">
                  <div className="absolute inset-0 rounded-full border-2 border-amber-200 animate-ping"></div>
                  <div className="absolute inset-2 rounded-full border border-amber-300 animate-pulse"></div>
                </div>
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-4 tracking-wider">
                CALL US AT
              </h3>
              <div className="space-y-2">
                <p className="text-slate-600 text-lg">0032 987 65 432</p>
                <p className="text-slate-600 text-lg">+00 123 45 678</p>
              </div>
            </div>

            {/* Mail Us */}
            <div className="text-center group">
              <div className="relative mb-8">
                <div className="w-24 h-24 mx-auto bg-amber-100 rounded-full flex items-center justify-center group-hover:bg-amber-500 transition-all duration-500">
                  <Mail className="h-12 w-12 text-amber-500 group-hover:text-white transition-colors duration-500" />
                </div>
                {/* Animated circles */}
                <div className="absolute inset-0 w-24 h-24 mx-auto">
                  <div className="absolute inset-0 rounded-full border-2 border-amber-200 animate-ping"></div>
                  <div className="absolute inset-2 rounded-full border border-amber-300 animate-pulse"></div>
                </div>
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-4 tracking-wider">
                MAIL US AT
              </h3>
              <div className="space-y-2">
                <p className="text-slate-600 text-lg">info@example.com</p>
                <p className="text-slate-600 text-lg">abc@ebook.com</p>
              </div>
            </div>

            {/* Find Us */}
            <div className="text-center group">
              <div className="relative mb-8">
                <div className="w-24 h-24 mx-auto bg-amber-100 rounded-full flex items-center justify-center group-hover:bg-amber-500 transition-all duration-500">
                  <MapPin className="h-12 w-12 text-amber-500 group-hover:text-white transition-colors duration-500" />
                </div>
                {/* Animated circles */}
                <div className="absolute inset-0 w-24 h-24 mx-auto">
                  <div className="absolute inset-0 rounded-full border-2 border-amber-200 animate-ping"></div>
                  <div className="absolute inset-2 rounded-full border border-amber-300 animate-pulse"></div>
                </div>
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-4 tracking-wider">
                FIND US AT
              </h3>
              <div className="space-y-2">
                <p className="text-slate-600 text-lg">
                  Dr. Richard Pathirana Public Library
                </p>
                <p className="text-slate-600 text-lg">
                  1st Cross St, Galle 80000
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Form and Map Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16">
            {/* Contact Form */}
            <div>
              <div className="mb-12">
                <h2 className="text-4xl font-bold text-slate-800 mb-4 tracking-wide">
                  FEEL FREE TO{" "}
                  <span className="text-amber-500">CONTACT US</span>
                </h2>
                <p className="text-slate-600 text-lg leading-relaxed">
                  Aenean ultricies iaculis cursus. Mauris enim tellus, finibus
                  in felis a, sollicitudin iaculis dolor.
                </p>
              </div>

              {isSubmitted ? (
                <Card className="p-8 text-center bg-green-50 border-green-200 shadow-lg">
                  <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-green-800 mb-2">
                    Message Sent Successfully!
                  </h3>
                  <p className="text-green-700 mb-4">
                    Thank you for contacting us. We'll respond to your message
                    within 24 hours.
                  </p>
                  <Button
                    onClick={() => setIsSubmitted(false)}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    Send Another Message
                  </Button>
                </Card>
              ) : (
                <div className="space-y-6">
                  {/* Name Field */}
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400">
                      <User className="h-5 w-5" />
                    </div>
                    <Input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Name"
                      required
                      className="w-full h-14 pl-12 pr-4 bg-slate-50 border-slate-200 text-lg focus:bg-white focus:border-amber-500 transition-all"
                    />
                  </div>

                  {/* Email Field */}
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400">
                      <AtSign className="h-5 w-5" />
                    </div>
                    <Input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="Email"
                      required
                      className="w-full h-14 pl-12 pr-4 bg-slate-50 border-slate-200 text-lg focus:bg-white focus:border-amber-500 transition-all"
                    />
                  </div>

                  {/* Subject Field */}
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400">
                      <Edit3 className="h-5 w-5" />
                    </div>
                    <Input
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={handleInputChange}
                      placeholder="Subject"
                      required
                      className="w-full h-14 pl-12 pr-4 bg-slate-50 border-slate-200 text-lg focus:bg-white focus:border-amber-500 transition-all"
                    />
                  </div>

                  {/* Message Field */}
                  <div className="relative">
                    <div className="absolute left-4 top-6 text-slate-400">
                      <MessageSquare className="h-5 w-5" />
                    </div>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      placeholder="Message"
                      required
                      rows={6}
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 text-lg focus:bg-white focus:border-amber-500 focus:outline-none transition-all resize-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-4">
                    <Button
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                      className="bg-amber-600 hover:bg-amber-700 px-8"
                    >
                      {isSubmitting ? "SENDING..." : "SEND NOW"}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Map Section */}
            <div>
              <div className="h-full min-h-[500px] bg-slate-100 overflow-hidden shadow-lg relative">
                {/* Custom Map Design */}
                <div className="absolute inset-0 bg-gradient-to-br from-slate-200 to-slate-300">
                  {/* Map Grid Pattern */}
                  <div className="absolute inset-0 opacity-30">
                    <svg
                      className="w-full h-full"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <defs>
                        <pattern
                          id="mapgrid"
                          width="50"
                          height="50"
                          patternUnits="userSpaceOnUse"
                        >
                          <path
                            d="M 50 0 L 0 0 0 50"
                            fill="none"
                            stroke="#64748b"
                            strokeWidth="0.5"
                          />
                        </pattern>
                      </defs>
                      <rect width="100%" height="100%" fill="url(#mapgrid)" />
                    </svg>
                  </div>

                  {/* Map Roads */}
                  <div className="absolute top-1/3 left-0 w-full h-2 bg-slate-400 opacity-70"></div>
                  <div className="absolute top-0 left-2/3 w-2 h-full bg-slate-400 opacity-70"></div>
                  <div className="absolute bottom-1/4 left-0 w-3/4 h-2 bg-slate-400 opacity-70"></div>
                  <div className="absolute top-1/2 left-1/4 w-2 h-1/2 bg-slate-400 opacity-70"></div>

                  {/* Map Elements */}
                  <div className="absolute top-1/4 left-1/3 w-4 h-4 bg-green-500 rounded opacity-80"></div>
                  <div className="absolute top-2/3 right-1/4 w-3 h-3 bg-cyan-500 rounded-full opacity-80"></div>
                  <div className="absolute bottom-1/3 left-1/5 w-5 h-5 bg-yellow-500 rounded opacity-80"></div>
                  <div className="absolute top-1/6 right-1/3 w-3 h-3 bg-purple-500 rounded-full opacity-80"></div>

                  {/* Main Location Marker */}
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <div className="relative">
                      <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center text-white shadow-lg animate-bounce">
                        <MapPin className="h-5 w-5" />
                      </div>
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 bg-white px-3 py-2 rounded-lg shadow-lg text-sm font-medium text-slate-700 whitespace-nowrap border">
                        📍 Dr. Richard Pathirana Public Library
                      </div>
                      {/* Marker shadow */}
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-3 h-3 bg-red-500 rounded-full opacity-30 animate-ping"></div>
                    </div>
                  </div>

                  {/* Water/River areas */}
                  <div className="absolute bottom-0 left-0 w-full h-16 bg-cyan-300 opacity-40"></div>
                  <div className="absolute top-3/4 right-0 w-24 h-full bg-cyan-300 opacity-30"></div>
                </div>

                {/* Map Controls */}
                <div className="absolute top-4 right-4 flex flex-col space-y-1">
                  <button className="w-10 h-10 bg-white hover:bg-slate-50 text-slate-700 font-bold shadow-lg border flex items-center justify-center text-xl">
                    +
                  </button>
                  <button className="w-10 h-10 bg-white hover:bg-slate-50 text-slate-700 font-bold shadow-lg border flex items-center justify-center text-xl">
                    −
                  </button>
                </div>

                {/* Map Attribution */}
                <div className="absolute bottom-2 left-2 bg-white/90 px-2 py-1 text-xs text-slate-600 font-medium">
                  📍 Galle, Sri Lanka - 26M8+XXV
                </div>

                {/* Compass */}
                <div className="absolute top-4 left-4 w-12 h-12 bg-white/90 rounded-full flex items-center justify-center shadow-lg border">
                  <div className="text-red-500 font-bold text-lg">N</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Section */}
      <section className="py-16 bg-gradient-to-r from-amber-600 to-orange-600 text-white relative overflow-hidden">
        {/* Background elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full"></div>
          <div className="absolute bottom-20 right-20 w-24 h-24 bg-white rounded-full"></div>
        </div>

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Start Your Reading Journey?
          </h2>
          <p className="text-xl text-amber-100 mb-8">
            Join thousands of readers discovering their perfect books with our
            platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button className="bg-white text-amber-600 hover:bg-amber-50 font-semibold px-8 py-3">
              Get Started Free
            </Button>
            <Button
              variant="outline"
              className="border text-white bg-white/10 font-semibold px-8 py-3"
            >
              Browse Books
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactUsPage;
