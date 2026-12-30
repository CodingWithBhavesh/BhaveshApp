import React from "react";

const About = (props) => {
  return (
    <div className="Full-about">
      <div className="container">
        <h1>About</h1>
        <div className="container">
          <div>
            <div className="accordion" id="accordionPanelsStayOpenExample">
              <div
                className="accordion-item"
                style={{
                  backgroundColor: props.mode === "light" ? "black" : "white",
                }}
              >
                <h2 className="accordion-header">
                  <button
                    className="accordion-button"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#panelsStayOpen-collapseOne"
                    aria-expanded="true"
                    aria-controls="panelsStayOpen-collapseOne"
                  >
                    About the App
                  </button>
                </h2>
                <div
                  id="panelsStayOpen-collapseOne"
                  className="accordion-collapse collapse show"
                >
                  <div className="accordion-body">
                    <strong>BhaveshApp is a personal project where I build useful text tools and experiment with web development.</strong>
                  </div>
                </div>
              </div>
              <div className="accordion-item">
                <h2 className="accordion-header">
                  <button
                    className="accordion-button collapsed"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#panelsStayOpen-collapseTwo"
                    aria-expanded="false"
                    aria-controls="panelsStayOpen-collapseTwo"
                  >
                    About Me
                  </button>
                </h2>
                <div
                  id="panelsStayOpen-collapseTwo"
                  className="accordion-collapse collapse"
                > 
                  <div className="accordion-body">
                    <strong>Hi, I'm Bhavesh, a first-year B.Tech CSE student interested in programming and building useful applications.</strong>
                  </div>
                </div>
              </div>
              <div className="accordion-item">
                <h2 className="accordion-header">
                  <button
                    className="accordion-button collapsed"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#panelsStayOpen-collapseThree"
                    aria-expanded="false"
                    aria-controls="panelsStayOpen-collapseThree"
                  >
                    Acknowledgements
                  </button>
                </h2>
                <div
                  id="panelsStayOpen-collapseThree"
                  className="accordion-collapse collapse"
                >
                  <div className="accordion-body">
                    <strong>
                      I'm grateful to my family and friends for their support and encouragement.
                    </strong>
                  </div>
                </div>
              </div>
              <div className="accordion-item">
                <h2 className="accordion-header">
                  <button
                    className="accordion-button collapsed"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#panelsStayOpen-collapseFour"
                    aria-expanded="false"
                    aria-controls="panelsStayOpen-collapseFour"
                  >
                    Contact
                  </button>
                </h2>
                <div
                  id="panelsStayOpen-collapseFour"
                  className="accordion-collapse collapse"
                >
                  <div className="accordion-body">
                    <a href="https://wa.me/919817100103" target="_blank"  style={{ color: 'blue', textDecoration: 'none',fontSize:'1.3rem' }}>
                      Message me on WhatsApp
                    </a>
                    <br/>
                  </div>
                </div>
                
              </div>
              <div className="my-3">
              <strong style={{fontSize:"1.6rem"}}>Explore my other project:</strong> 
              <a  href="https://codingwithbhavesh.github.io/Lock_information/"  target="_blank"  style={{ color: 'blue', textDecoration: 'none' }}> LockInfo</a>
            </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default About;
