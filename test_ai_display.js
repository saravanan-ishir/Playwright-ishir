const fetch = require('node-fetch');

async function testAIDisplay() {
  try {
    // Login as developer
    console.log('🔐 Logging in as developer...');
    const loginResponse = await fetch('http://localhost:4001/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'agoyal@ishir.com',
        password: 'test123'
      })
    });
    
    if (!loginResponse.ok) {
      console.error('❌ Login failed:', await loginResponse.text());
      return;
    }
    
    const loginData = await loginResponse.json();
    console.log('✅ Login successful:', { email: loginData.email, role: loginData.role });
    
    // Get feedback list
    console.log('🔍 Getting feedback list...');
    const feedbackResponse = await fetch('http://localhost:4001/api/feedback', {
      headers: { 
        'Authorization': `Bearer ${loginData.token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!feedbackResponse.ok) {
      console.error('❌ Feedback list failed:', await feedbackResponse.text());
      return;
    }
    
    const feedbackList = await feedbackResponse.json();
    console.log('📊 Feedback list received:', feedbackList.length, 'items');
    
    // Find feedback with AI analysis
    const feedbackWithAI = feedbackList.find(fb => fb.aiAnalysis);
    if (!feedbackWithAI) {
      console.log('❌ No feedback with AI analysis found in list');
      return;
    }
    
    console.log('✅ Found feedback with AI analysis:');
    console.log('  ID:', feedbackWithAI.id);
    console.log('  AI Analysis length:', feedbackWithAI.aiAnalysis ? feedbackWithAI.aiAnalysis.length : 0);
    console.log('  AI Analysis preview:', feedbackWithAI.aiAnalysis ? feedbackWithAI.aiAnalysis.substring(0, 100) + '...' : 'None');
    
    // Test single feedback endpoint
    console.log('🔍 Testing single feedback endpoint...');
    const singleFeedbackResponse = await fetch(`http://localhost:4001/api/feedback/${feedbackWithAI.id}`, {
      headers: { 
        'Authorization': `Bearer ${loginData.token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!singleFeedbackResponse.ok) {
      console.error('❌ Single feedback failed:', await singleFeedbackResponse.text());
      return;
    }
    
    const singleFeedback = await singleFeedbackResponse.json();
    console.log('✅ Single feedback received:');
    console.log('  ID:', singleFeedback.id);
    console.log('  AI Analysis length:', singleFeedback.aiAnalysis ? singleFeedback.aiAnalysis.length : 0);
    console.log('  AI Analysis preview:', singleFeedback.aiAnalysis ? singleFeedback.aiAnalysis.substring(0, 100) + '...' : 'None');
    
    // Test formatAIAnalysis function (simulate frontend)
    console.log('🔍 Testing AI analysis formatting...');
    const formattedAnalysis = formatAIAnalysis(singleFeedback.aiAnalysis);
    console.log('✅ Formatted analysis length:', formattedAnalysis.length);
    console.log('✅ Formatted analysis preview:', formattedAnalysis.substring(0, 200) + '...');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Simulate the formatAIAnalysis function from frontend
function formatAIAnalysis(analysis) {
  if (!analysis) return 'No analysis available';
  
  // Split the analysis into sections
  const sections = analysis.split('##');
  let formattedHTML = '<div class="ai-analysis-container">';
  
  sections.forEach(section => {
    if (!section.trim()) return;
    
    const lines = section.trim().split('\n');
    const title = lines[0].trim();
    const content = lines.slice(1).join('\n').trim();
    
    if (title.includes('🔴 HIGH PRIORITY')) {
      formattedHTML += `
        <div class="priority-section high-priority">
          <h3 class="priority-title high">🔴 HIGH PRIORITY ISSUES</h3>
          <div class="priority-content">${formatContent(content)}</div>
        </div>
      `;
    } else if (title.includes('🟡 MEDIUM PRIORITY')) {
      formattedHTML += `
        <div class="priority-section medium-priority">
          <h3 class="priority-title medium">🟡 MEDIUM PRIORITY ISSUES</h3>
          <div class="priority-content">${formatContent(content)}</div>
        </div>
      `;
    } else if (title.includes('🟢 LOW PRIORITY')) {
      formattedHTML += `
        <div class="priority-section low-priority">
          <h3 class="priority-title low">🟢 LOW PRIORITY ISSUES</h3>
          <div class="priority-content">${formatContent(content)}</div>
        </div>
      `;
    } else if (title.includes('📊 SUMMARY')) {
      formattedHTML += `
        <div class="priority-section summary-section">
          <h3 class="priority-title summary">📊 SUMMARY</h3>
          <div class="priority-content">${formatContent(content)}</div>
        </div>
      `;
    } else {
      // Handle any other sections
      formattedHTML += `
        <div class="priority-section">
          <h3 class="priority-title">${title}</h3>
          <div class="priority-content">${formatContent(content)}</div>
        </div>
      `;
    }
  });
  
  formattedHTML += '</div>';
  return formattedHTML;
}

// Simulate the formatContent function from frontend
function formatContent(content) {
  if (!content) return '';
  
  return content
    .split('\n')
    .map(line => {
      line = line.trim();
      if (line.startsWith('- ')) {
        return `<li>${line.substring(2)}</li>`;
      } else if (line.startsWith('• ')) {
        return `<li>${line.substring(2)}</li>`;
      } else if (line.startsWith('* ')) {
        return `<li>${line.substring(2)}</li>`;
      } else if (line) {
        return `<p>${line}</p>`;
      }
      return '';
    })
    .filter(line => line)
    .join('')
    .replace(/<li>/g, '<ul><li>')
    .replace(/<\/li>/g, '</li></ul>')
    .replace(/<\/ul><ul>/g, '')
    .replace(/<ul><\/ul>/g, '');
}

testAIDisplay();
