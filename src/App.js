import './App.css';
import React, { useState } from 'react';
import Alert from './components/Alert';
import Navbar from './components/Navbar';
import TextForm from './components/TextForm';
import About from './components/about';
import DiceGame from './components/game';
// import Nopage from './components/Nopage';





const App = (props) =>  {
  const [mode ,setMode] = useState('light');//wheather which mode is activated

  // const removeBgcolor =()=>{  
  //   document.body.classList.remove('bg-dark')
  //   document.body.classList.remove('bg-light')
  //   document.body.classList.remove('bg-primary')
  //   document.body.classList.remove('bg-danger')
  //   document.body.classList.remove('bg-success')
  //   document.body.classList.remove('bg-warning')
  // }
  const toggleMode = () => {
    const next = mode === 'light' ? 'dark' : 'light';
    document.body.style.backgroundColor = next === 'dark' ? '#2e2e2e' : 'white';
    setMode(next);
    showAlert(next === 'dark' ? 'Dark mode enable sucessfully' : 'Light mode enable sucessfully', 'success');
    document.title = 'TextTransformation - ' + (next === 'dark' ? 'Dark' : 'Light');
  };

  const [alert,setAlert] = useState(null)// means initial value on alert is null

  const showAlert=(message , type)=>{
      setAlert({
        msg:message, //both name can same or different
        type:type
      } 
    )
    setTimeout(() => {
      setAlert(null)
    }, 1000);
  }
  

  const [currentView, setCurrentView] = useState('TextForm'); // Default view set to TextForm
  
  // Function to switch views
  const switchView = (view) => {
    setCurrentView(view);
};


// const seeAlert = (message, type) => {
//   setAlert({ msg: message, type: type });
//   setTimeout(() => setAlert(null), 2000);
// };


  


  return (

    <>
      <Navbar title="Bhavesh's App" switchView={switchView}  mode={mode} about={About} toggleMode={toggleMode} />
      <Alert alert={alert} toggleMode={toggleMode}/>
      {/* <TextForm toggleMode={toggleMode} showAlert={showAlert} heading="Yha Nicha Daloo" mode={mode}/> */}
      
      

      {/* Conditional rendering based on currentView state */}
      <div className="container my-4">
         {currentView === 'TextForm' && <TextForm toggleMode={toggleMode} showAlert={showAlert} heading="Enter text to analyze" mode={mode} />}
         {currentView === 'DiceGame' && <DiceGame />}
         {currentView === 'About' && <About />}
     </div>      


      {/* <DiceGame/> 
      <About/> */}
    
    
    
    
    
 
   </>
  );
}


export default App;
{/* <Navbar title="Bhavesh's App" secondcomponents="About"/>  */}
{/* <Navbar/> */}
