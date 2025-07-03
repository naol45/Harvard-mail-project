document.addEventListener('DOMContentLoaded', function() {

  // Use buttons to toggle between views
  document.querySelector('#inbox').addEventListener('click', () => load_mailbox('inbox'));
  document.querySelector('#sent').addEventListener('click', () => load_mailbox('sent'));
  document.querySelector('#archived').addEventListener('click', () => load_mailbox('archive'));
  document.querySelector('#compose').addEventListener('click', compose_email);
  document.querySelector('#send_email').addEventListener('click', send_mail);
  // By default, load the inbox
  load_mailbox('inbox');
  // Archive event listners
  
  archive.addEventListener('click', () => {
    const emailID = archive.dataset.emailId;
    fetch(`/emails/${emailID}`, {
      method: 'PUT',
      body: JSON.stringify({
          archived: true
      })
    })
    setTimeout(() => {
        load_mailbox('inbox');
    }, 50);
  });
  unarchive.addEventListener('click', () => {
    const emailID = unarchive.dataset.emailId;
    fetch(`/emails/${emailID}`, {
      method: 'PUT',
      body: JSON.stringify({
          archived: false
      })
    })
    setTimeout(() => {
        load_mailbox('inbox');
    }, 50);
  })  
});

function compose_email() {

  // Show compose view and hide other views
  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'block';

  // Clear out composition fields
  document.querySelector('#compose-recipients').value = '';
  document.querySelector('#compose-subject').value = '';
  document.querySelector('#compose-body').value = '';
}

function load_mailbox(mailbox) {
  
  // Show the mailbox and hide other views
  document.querySelector('#emails-view').style.display = 'block';
  document.querySelector('#compose-view').style.display = 'none';
  document.querySelector('#single-email-view').style.display = 'none';

  document.querySelector('#all_email_view').innerHTML = '';
  // Show the mailbox name
  document.querySelector('#emails-title').innerHTML = `<h3>${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</h3>`;
  
  fetch(`/emails/${mailbox}`)
  .then(response => response.json())
  .then(emails => {
      // Print emails
      console.log(emails);
      emails.forEach(email => {
         
        const emailItemDiv = document.createElement('div');
          emailItemDiv.classList.add('email-item');
          
          let senderHTML = `<h5 class="sender">From: ${email.sender}</h5>`;
          let recipientsHTML = `<h5 class="recipients">To: ${email.recipients}</h5>`;
          if (mailbox === 'inbox') {
              recipientsHTML = '';
          } else if (mailbox === 'sent') {
              senderHTML = ''; 
          }

          emailItemDiv.innerHTML = `<br>
            ${recipientsHTML}
            ${senderHTML}
            <p class="subject">${email.subject}</p>
            <pre class="timestamp"><sup>${email.timestamp}</sup></pre>
          `;

          emailItemDiv.addEventListener('click', () => view_email(email.id));
          document.querySelector('#all_email_view').append(emailItemDiv);
          if (email.read) {
            emailItemDiv.classList.add('read');
          }

        });
      
  });
}

function send_mail() {
  const recipients = document.querySelector('#compose-recipients').value;
  const subject = document.querySelector('#compose-subject').value;
  const body = document.querySelector('#compose-body').value;

  fetch('/emails', {
    method: 'POST',
    body: JSON.stringify({
        recipients: recipients,
        subject: subject,
        body: body
    })
  })
  .then(response => response.json())
  .then(result => {
      // Print result
      console.log(result);
  });

  load_mailbox('sent');
}

function view_email(id) {
  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'none';
  document.querySelector('#single-email-view').style.display = 'block';

  const archive = document.querySelector('#archive');
  const unarchive = document.querySelector('#unarchive');

  fetch(`/emails/${id}`)
  .then(response => response.json())
  .then(email => {
      console.log(email);
      fetch(`/emails/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
            read: true
        })
      })

      archive.dataset.emailId = id; 
      unarchive.dataset.emailId = id; 

      document.querySelector('#single_email').innerHTML = `
        <h5>Sender: ${email.sender}</h5>
        <h5>Recipients: ${email.recipients}</h5>
        <span>${email.timestamp}</span><br>
        <p class="email_p">${email.body}</P>
      `;

      if (email.archived) {
        archive.style.display = 'none';
        unarchive.style.display = 'block';
      } else if (email.archived === false) {
        archive.style.display = 'block';
        unarchive.style.display = 'none';
      }
      document.querySelector('#reply').addEventListener('click', () => reply(id));
  });
  
}

function reply(id) {
  const recipients = document.querySelector('#compose-recipients').value;
  const subject = document.querySelector('#compose-subject').value;
  const body = document.querySelector('#compose-body').value;
  
  document.querySelector('#single-email-view').style.display = 'none';
  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'block';
  document.querySelector('#compose-heading').innerHTML = 'Reply Email';
  

  fetch(`/emails/${id}`)
  .then(response => response.json())
  .then(email => {
      // Print email
      console.log(email);
      recipients.innerHTML = email.sender;
      subject.innerHTML = `Re: ${email.subject}`;

      document.querySelector('#compose-recipients').value = email.sender;

      if (email.subject.startsWith('Re: ')) {
        document.querySelector('#compose-subject').value = email.subject
      } else {
        document.querySelector('#compose-subject').value = `Re: ${email.subject}`;
      }
      
      document.querySelector('#compose-body').value = `On ${email.timestamp} ${email.sender} wrote: "${email.body}"`;
  });
  
}