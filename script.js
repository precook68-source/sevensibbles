// Update year in footer
document.getElementById("year").innerText = new Date().getFullYear();

// ========== ENVIRONMENT CONFIGURATION ==========
// Read from .env file or use defaults
const SUPABASE_URL = import.meta.env?.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const SUPABASE_KEY = import.meta.env?.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

// Member Login Credentials (from .env or defaults)
const LOGIN_USERNAME = import.meta.env?.VITE_LOGIN_USERNAME || 'ajay';
const LOGIN_PASSWORD = import.meta.env?.VITE_LOGIN_PASSWORD || 'ajay2266';

// Initialize Supabase client (add this script tag in HTML: <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>)
let supabase = null;

// Initialize Supabase if library is available
if (typeof window.supabase !== 'undefined') {
  supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
}

// Store message in Supabase
async function storeMessageInSupabase(name, email, message) {
  if (!supabase) {
    console.log("Supabase not initialized, storing locally");
    return;
  }

  try {
    const { data, error } = await supabase
      .from('messages')
      .insert([
        {
          name: name,
          email: email,
          message: message,
          created_at: new Date().toISOString(),
          ip_address: await getClientIP()
        }
      ]);

    if (error) {
      console.error("Error storing message:", error);
    } else {
      console.log("Message stored successfully:", data);
    }
  } catch (err) {
    console.error("Supabase error:", err);
  }
}

// Get client IP address
async function getClientIP() {
  try {
    const response = await fetch('https://api.ipify.org?format=json');
    const data = await response.json();
    return data.ip;
  } catch (err) {
    return 'unknown';
  }
}

// Store comment in Supabase
async function storeCommentInSupabase(projectId, author, comment) {
  if (!supabase) return;

  try {
    const { data, error } = await supabase
      .from('comments')
      .insert([
        {
          project_id: projectId,
          author: author,
          comment: comment,
          created_at: new Date().toISOString()
        }
      ]);

    if (error) {
      console.error("Error storing comment:", error);
    }
  } catch (err) {
    console.error("Comment storage error:", err);
  }
}

// Fetch messages from Supabase
async function fetchMessagesFromSupabase() {
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error("Error fetching messages:", error);
      return [];
    }
    return data || [];
  } catch (err) {
    console.error("Fetch error:", err);
    return [];
  }
}

// ========== END SUPABASE CONFIGURATION ==========

// Smooth active link update
function updateActiveLink() {
  const links = document.querySelectorAll('.navbar nav a');
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  
  links.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === currentPage) {
      link.classList.add('active');
    }
  });
}

// Call on page load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', updateActiveLink);
} else {
  updateActiveLink();
}

// Contact form submission
function sendMsg(e) {
  e.preventDefault();
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const message = document.getElementById("message").value;
  
  // Validate inputs
  if (!name || !email || !message) {
    document.getElementById("status").innerText = "Please fill all fields.";
    return;
  }
  
  // Store in Supabase
  storeMessageInSupabase(name, email, message);
  
  // Show success message
  document.getElementById("status").innerText =
    "Thanks " + name + "! Your message is sent. We'll reply soon! ✅";
  
  // Reset form
  e.target.reset();
  
  // Clear message after 5 seconds
  setTimeout(() => {
    document.getElementById("status").innerText = "";
  }, 5000);
}

// ========== SUPABASE HEARTBEAT (Keep project alive) ==========
// This prevents your Supabase project from pausing after 7 days of inactivity
function startSupabaseHeartbeat() {
  if (!supabase) {
    console.log("⚠️ Supabase not initialized for heartbeat");
    return;
  }

  // Check every 6 hours to keep project alive
  setInterval(async () => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('count(*)', { count: 'exact', head: true });
      
      if (!error) {
        console.log('✅ Supabase heartbeat - Project kept alive');
      }
    } catch (err) {
      console.error('Heartbeat error:', err);
    }
  }, 1000 * 60 * 60 * 6); // Every 6 hours
}

// Start heartbeat on page load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(startSupabaseHeartbeat, 2000);
  });
} else {
  setTimeout(startSupabaseHeartbeat, 2000);
}

// Alternative: More aggressive heartbeat (every 4 hours)
// Uncomment below for more frequent checks
/*
function startAggressiveHeartbeat() {
  if (!supabase) return;
  
  setInterval(async () => {
    try {
      await supabase.from('messages').select('count(*)', { count: 'exact', head: true });
      console.log('💚 Heartbeat - Project active');
    } catch (err) {
      console.log('Heartbeat check');
    }
  }, 1000 * 60 * 60 * 4); // Every 4 hours
}
startAggressiveHeartbeat();
*/

// ========== END SUPABASE HEARTBEAT ==========

// Intersection Observer for animation on scroll
if ('IntersectionObserver' in window) {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animation = 'fadeInUp 0.8s ease forwards';
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);
  
  // Observe skill bars for animation
  document.querySelectorAll('.bar span').forEach(bar => {
    observer.observe(bar);
  });
}

// Add smooth scroll behavior
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href !== '#') {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  });
});
