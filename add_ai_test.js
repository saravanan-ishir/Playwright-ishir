const sqlite3 = require('sqlite3').verbose();

function addAITest() {
  const db = new sqlite3.Database('./backend/appdata.db');
  
  const testAI = `## 🔴 HIGH PRIORITY ISSUES
- Critical UI layout issue affecting user experience
- Missing error handling for form submission

## 🟡 MEDIUM PRIORITY ISSUES  
- Button styling could be improved for better accessibility
- Consider adding loading states for better UX

## 🟢 LOW PRIORITY ISSUES
- Minor spacing adjustments recommended
- Consider adding tooltips for better guidance

## 📊 SUMMARY
Overall good design with room for improvement in error handling and accessibility.`;

  const testAI2 = `## 🔴 HIGH PRIORITY ISSUES
- Navigation menu not responsive on mobile devices
- Form validation errors not clearly displayed

## 🟡 MEDIUM PRIORITY ISSUES  
- Color contrast could be improved for accessibility
- Consider adding breadcrumb navigation

## 🟢 LOW PRIORITY ISSUES
- Font size could be slightly larger
- Add hover effects for better interactivity

## 📊 SUMMARY
Good mobile-first approach but needs improvements in accessibility and error handling.`;

  // Add AI analysis to the first feedback item assigned to agoyal@ishir.com
  db.run("UPDATE feedback SET aiAnalysis = ? WHERE assignedTo = 'agoyal@ishir.com' AND id = (SELECT MIN(id) FROM feedback WHERE assignedTo = 'agoyal@ishir.com')", 
    [testAI], 
    function(err) {
      if (err) {
        console.error('❌ Error updating agoyal feedback:', err.message);
      } else {
        console.log('✅ AI analysis added to agoyal@ishir.com feedback item');
        
        // Add AI analysis to the first feedback item assigned to hema@ishir.com
        db.run("UPDATE feedback SET aiAnalysis = ? WHERE assignedTo = 'hema@ishir.com' AND id = (SELECT MIN(id) FROM feedback WHERE assignedTo = 'hema@ishir.com')", 
          [testAI2], 
          function(err) {
            if (err) {
              console.error('❌ Error updating hema feedback:', err.message);
            } else {
              console.log('✅ AI analysis added to hema@ishir.com feedback item');
              
              // Verify the updates
              db.all("SELECT id, email, assignedTo, LENGTH(aiAnalysis) as ai_length FROM feedback WHERE aiAnalysis IS NOT NULL", 
                (err, rows) => {
                  if (err) {
                    console.error('❌ Error verifying updates:', err.message);
                  } else {
                    console.log('✅ Verification successful:');
                    rows.forEach(row => {
                      console.log(`  ID: ${row.id}, Email: ${row.email}, AssignedTo: ${row.assignedTo}, AI Length: ${row.ai_length} chars`);
                    });
                  }
                  db.close();
                }
              );
            }
          }
        );
      }
    }
  );
}

addAITest();
