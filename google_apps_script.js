/**
 * ==============================================================================
 * GOOGLE APPS SCRIPT - LEAD CAPTURE TO GOOGLE SHEETS + GOOGLE DRIVE + GMAIL ALERTS
 * ==============================================================================
 * 
 * 📁 AUTOMATIC FILE ATTACHMENT SAVING TO GOOGLE DRIVE:
 * - When a client attaches a file (PDF, DOCX, PNG, JPG, ZIP), this script:
 *   1. Automatically saves the file into a "Portfolio Inquiry Attachments" folder in your Google Drive.
 *   2. Generates a secure, clickable Google Drive preview link.
 *   3. Inserts the clickable Google Drive Link directly into your Google Sheet row.
 *   4. Includes a direct "View Attached File" button in your Gmail notification alert!
 * 
 * ------------------------------------------------------------------------------
 * HOW TO UPDATE IN APPS SCRIPT:
 * 1. Open your Google Sheet and click: Extensions > Apps Script
 * 2. Replace all existing code with this entire file.
 * 3. Click the "Save" icon (Floppy disk).
 * 4. Click "Deploy" (top right blue button) > "Manage deployments".
 * 5. Click the "Pencil (Edit)" icon > Set Version to "New version" > Click "Deploy".
 * ==============================================================================
 */

// Recipient email address for lead notifications
var CUSTOM_RECIPIENT_EMAIL = "pauldebashish115@gmail.com"; 

/**
 * ==============================================================================
 * 🔑 ONE-TIME AUTHORIZATION & TEST FUNCTION:
 * Run this once in the Apps Script editor to grant permissions and test delivery:
 * 1. Select "testNotification" from the function dropdown at top toolbar.
 * 2. Click "Run".
 * 3. If prompted, click "Review permissions" -> choose your account -> "Advanced" -> "Go to... (unsafe)" -> "Allow".
 * 4. Check your Gmail inbox (pauldebashish115@gmail.com) for the test alert!
 * 5. Then click "Deploy" > "Manage deployments" > Edit (pencil) > "New version" > "Deploy".
 * ==============================================================================
 */
function testNotification() {
  authorizeDrive();
  sendEmailNotification(
    "David Miller (Test)",
    "Miller Design Studio",
    "david.miller@studio-demo.com",
    "+1 (415) 890-1234",
    "UI/UX Design",
    "Professional: Business / portfolio website",
    "₹30,000–₹50,000",
    "Hello Debashish, looking to redesign our agency portfolio with modern 3D scroll motion and fast loading times. Attached is our initial wireframe outline.",
    "",
    "",
    {
      location: "San Francisco, CA, US",
      ip: "203.0.113.42",
      timezone: "America/Los_Angeles",
      currency: "USD",
      sourcePage: "/services",
      referrer: "https://www.google.com/"
    }
  );
  Logger.log("✅ Test notification sent to: " + CUSTOM_RECIPIENT_EMAIL);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function authorizeDrive() {
  var root = DriveApp.getRootFolder();
  var folderName = "Portfolio Inquiry Attachments";
  var folders = DriveApp.getFoldersByName(folderName);
  var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(folderName);
  Logger.log("✅ Google Drive permission granted successfully! Folder ready: " + folder.getName());
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = {};

    if (e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (err) {
        data = e.parameter;
      }
    } else if (e.parameter) {
      data = e.parameter;
    }

    // Optional shared secret validation (set LEAD_WEBHOOK_SECRET in Apps Script Project Settings -> Script Properties)
    var expectedSecret = PropertiesService.getScriptProperties().getProperty('LEAD_WEBHOOK_SECRET') || '';
    if (expectedSecret && String(data.webhook_secret || '') !== expectedSecret) {
      return ContentService
        .createTextOutput(JSON.stringify({ result: 'error', error: 'Unauthorized request' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var timestamp = new Date();
    var visitorLocation = (data.visitor_location || '').trim();
    var visitorIp = (data.visitor_ip || '').trim();
    var visitorTimezone = (data.visitor_timezone || '').trim();
    var submittedCurrency = (data.submitted_currency || '').trim();
    var sourcePage = (data.source_page || '').trim();
    var referrer = (data.referrer || '').trim();
    var meta = {
      location: visitorLocation || 'Unknown',
      ip: visitorIp || 'Not available',
      timezone: visitorTimezone || 'Not provided',
      currency: submittedCurrency || 'Auto',
      sourcePage: sourcePage || 'Not provided',
      referrer: referrer || 'Direct / Unknown'
    };

    if (data.type === 'calendly_booking') {
      sheet.appendRow([
        timestamp,
        'Calendly Booking',
        'Discovery Call Scheduled',
        '',
        '',
        '15-Min Discovery Call',
        'Calendly Event',
        submittedCurrency || '',
        'Event: ' + (data.eventUri || '') + ' | Invitee: ' + (data.inviteeUri || ''),
        'No file attached',
        meta.location,
        meta.ip,
        meta.timezone + (submittedCurrency ? ' (' + submittedCurrency + ')' : ''),
        meta.sourcePage,
        meta.referrer
      ]);
      return ContentService
        .createTextOutput(JSON.stringify({ result: 'success', message: 'Calendly booking logged.' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var name = (data.name || '').trim();
    var business = (data.business_name || '').trim();
    var email = (data.email || '').trim();
    
    // Force Google Sheets to treat phone number as plain text to preserve leading '+' country code
    var rawPhone = data.phone ? String(data.phone).trim() : '';
    var phone = rawPhone ? "'" + rawPhone : '';

    var service = (data.service || '').trim();
    var requirementTier = (data.requirement_tier || '').trim();
    var budget = (data.budget || '').trim();
    var message = (data.message || '').trim();

    // 1. Process Single or Multiple File Attachments -> Save into Google Drive
    var incomingFiles = [];
    if (Array.isArray(data.attachments) && data.attachments.length > 0) {
      incomingFiles = data.attachments.slice(0, 5);
    } else if (data.attachment_data && data.attachment_name) {
      incomingFiles = [{ name: data.attachment_name, data: data.attachment_data }];
    }

    var savedFiles = [];
    if (incomingFiles.length > 0) {
      var folderName = "Portfolio Inquiry Attachments";
      var folders = DriveApp.getFoldersByName(folderName);
      var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(folderName);

      for (var fi = 0; fi < incomingFiles.length; fi++) {
        var fItem = incomingFiles[fi];
        var fName = (fItem && fItem.name) ? String(fItem.name).trim() : '';
        var fData = (fItem && fItem.data) ? String(fItem.data) : '';
        if (!fName || !fData) continue;
        try {
          var contentType = "application/octet-stream";
          if (fData.indexOf("data:") !== -1 && fData.indexOf(";base64,") !== -1) {
            var parts = fData.split(";base64,");
            contentType = parts[0].replace("data:", "");
            fData = parts[1];
          }
          var decodedBytes = Utilities.base64Decode(fData);
          var blob = Utilities.newBlob(decodedBytes, contentType, fName);
          var driveFile = folder.createFile(blob);
          driveFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
          savedFiles.push({ name: fName, url: driveFile.getUrl() });
        } catch (fileErr) {
          savedFiles.push({ name: fName, url: '', error: fileErr.toString() });
        }
      }
    }

    var sheetAttachmentsText = savedFiles.length > 0
      ? savedFiles.map(function(sf) { return sf.url ? (sf.name + ': ' + sf.url) : (sf.name + ' (Error: ' + sf.error + ')'); }).join("\n")
      : 'No file attached';

    // 2. Append lead row to Google Sheets
    // Columns 1..10 preserved + Columns 11..15: [Location, IP Address, Timezone / Currency, Source Page, Referrer]
    sheet.appendRow([
      timestamp,
      name,
      business || 'Individual / Personal',
      email,
      phone,
      service,
      requirementTier || 'Not specified',
      budget,
      message,
      sheetAttachmentsText,
      meta.location,
      meta.ip,
      meta.timezone + (submittedCurrency ? ' (' + submittedCurrency + ')' : ''),
      meta.sourcePage,
      meta.referrer
    ]);

    // 3. Send instant Email Notification to your Gmail with Location, IP & Attribution
    var firstSaved = savedFiles[0] || {};
    var emailStatus = sendEmailNotification(name, business, email, rawPhone, service, requirementTier, budget, message, firstSaved.url || '', firstSaved.name || '', meta, savedFiles);

    return ContentService
      .createTextOutput(JSON.stringify({
        result: 'success',
        message: 'Lead saved successfully with attachment!',
        email_sent: emailStatus ? emailStatus.sent : false,
        email_error: emailStatus && emailStatus.error ? emailStatus.error : null
      }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: 'error', error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'active', message: 'Portfolio Lead API is operational!' }))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Sends a rich, formatted email alert to your Gmail account with 1-click Reply & Visitor Location
 */
function sendEmailNotification(name, business, email, phone, service, requirementTier, budget, message, attachmentUrl, attachmentName, meta, savedFiles) {
  try {
    var recipient = CUSTOM_RECIPIENT_EMAIL.trim() || Session.getActiveUser().getEmail() || Session.getEffectiveUser().getEmail();
    if (!recipient) return;

    meta = meta || { location: 'Unknown', ip: 'Not available', timezone: 'Not provided', currency: 'Auto', sourcePage: 'Not provided', referrer: 'Direct / Unknown' };
    var locTag = (meta.location && meta.location !== 'Unknown') ? ' [' + meta.location + ']' : '';
    var subject = "🚀 New Portfolio Consultation: " + name + (business ? " (" + business + ")" : "") + " - " + service + locTag;

    var filesList = Array.isArray(savedFiles) && savedFiles.length > 0
      ? savedFiles.filter(function(sf) { return sf && sf.url; })
      : (attachmentUrl ? [{ name: attachmentName || 'Attached File', url: attachmentUrl }] : []);

    var attachmentSection = '';
    if (filesList.length > 0) {
      var btnsHtml = filesList.map(function(sf) {
        return '<a href="' + escapeHtml(sf.url) + '" target="_blank" style="color: #ffffff; background: #ff6b35; padding: 7px 14px; border-radius: 6px; text-decoration: none; font-size: 13px; font-weight: 600; display: inline-block; margin: 4px 6px 4px 0;">View ' + escapeHtml(sf.name) + ' ↗</a>';
      }).join('');
      attachmentSection =
        '<div style="background: rgba(255,107,53,0.1); border: 1px solid rgba(255,107,53,0.3); padding: 14px; border-radius: 10px; margin-bottom: 22px;">' +
          '<strong style="color: #ff6b35; font-size: 14px; display: block; margin-bottom: 6px;">📎 Attached Files / Wireframes (' + filesList.length + '):</strong>' +
          btnsHtml +
        '</div>';
    }

    var safeName = escapeHtml(name);
    var safeEmail = escapeHtml(email);
    var safeService = escapeHtml(service);
    var attachedLinksInline = filesList.length > 0
      ? filesList.map(function(sf) { return '<a href="' + escapeHtml(sf.url) + '" target="_blank" style="color: #ff6b35; text-decoration: underline; font-weight: 600;">' + escapeHtml(sf.name) + ' ↗</a>'; }).join('<br>')
      : '<span style="color: #71717a;">None</span>';
    var attachedPlain = filesList.length > 0
      ? filesList.map(function(sf) { return sf.name + ": " + sf.url; }).join("\n  ")
      : "None";

    var htmlBody = 
      '<div style="font-family: -apple-system, BlinkMacSystemFont, Roboto, Arial, sans-serif; background-color: #0b0c10; color: #ffffff; padding: 28px; border-radius: 14px; max-width: 600px; margin: 0 auto; border: 1px solid rgba(255,255,255,0.12);">' +
        '<div style="border-bottom: 2px solid #ff6b35; padding-bottom: 14px; margin-bottom: 22px;">' +
          '<h2 style="color: #ffffff; margin: 0 0 4px; font-size: 22px; font-weight: 700;">🚀 New Project Consultation Inquiry</h2>' +
          '<span style="color: #a1a1aa; font-size: 13px;">Recorded in Google Sheets & Drive automatically</span>' +
        '</div>' +
        
        '<table style="width: 100%; border-collapse: collapse; margin-bottom: 18px;">' +
          '<tr><td style="padding: 8px 0; color: #a1a1aa; width: 150px; font-size: 14px;"><strong>Client Name:</strong></td><td style="padding: 8px 0; color: #ffffff; font-size: 15px; font-weight: 600;">' + safeName + '</td></tr>' +
          '<tr><td style="padding: 8px 0; color: #a1a1aa; font-size: 14px;"><strong>Business Name:</strong></td><td style="padding: 8px 0; color: #e4e4e7; font-size: 14px;">' + escapeHtml(business || 'Not provided') + '</td></tr>' +
          '<tr><td style="padding: 8px 0; color: #a1a1aa; font-size: 14px;"><strong>Email Address:</strong></td><td style="padding: 8px 0;"><a href="mailto:' + safeEmail + '" style="color: #38bdf8; text-decoration: none; font-size: 15px;">' + safeEmail + '</a></td></tr>' +
          '<tr><td style="padding: 8px 0; color: #a1a1aa; font-size: 14px;"><strong>Phone / WhatsApp:</strong></td><td style="padding: 8px 0; color: #ffffff; font-size: 15px;">' + escapeHtml(phone || 'Not provided') + '</td></tr>' +
          '<tr><td style="padding: 8px 0; color: #a1a1aa; font-size: 14px;"><strong>Service Required:</strong></td><td style="padding: 8px 0; color: #ff6b35; font-size: 15px; font-weight: 700;">' + safeService + '</td></tr>' +
          '<tr><td style="padding: 8px 0; color: #a1a1aa; font-size: 14px;"><strong>Requirement Tier:</strong></td><td style="padding: 8px 0; color: #cbd5e1; font-size: 14px;">' + escapeHtml(requirementTier || 'Not specified') + '</td></tr>' +
          '<tr><td style="padding: 8px 0; color: #a1a1aa; font-size: 14px;"><strong>Estimated Budget:</strong></td><td style="padding: 8px 0; color: #10b981; font-size: 15px; font-weight: 700;">' + escapeHtml(budget) + '</td></tr>' +
          '<tr><td style="padding: 8px 0; color: #a1a1aa; font-size: 14px; vertical-align: top;"><strong>Attached Files:</strong></td><td style="padding: 8px 0; font-size: 14px;">' + attachedLinksInline + '</td></tr>' +
        '</table>' +

        '<div style="background: rgba(56, 189, 248, 0.08); border: 1px solid rgba(56, 189, 248, 0.25); padding: 14px 16px; border-radius: 10px; margin-bottom: 20px;">' +
          '<strong style="color: #38bdf8; font-size: 13px; display: block; margin-bottom: 8px;">📍 Visitor Location &amp; Attribution:</strong>' +
          '<div style="color: #e2e8f0; font-size: 13px; line-height: 1.65;">' +
            '<strong>Location:</strong> ' + escapeHtml(meta.location) + '<br>' +
            '<strong>IP Address:</strong> ' + escapeHtml(meta.ip) + '<br>' +
            '<strong>Timezone / Mode:</strong> ' + escapeHtml(meta.timezone) + ' (' + escapeHtml(meta.currency) + ')<br>' +
            '<strong>Source Page:</strong> ' + escapeHtml(meta.sourcePage) + '<br>' +
            '<strong>Referrer:</strong> ' + escapeHtml(meta.referrer) +
          '</div>' +
        '</div>' +
        
        attachmentSection +

        '<div style="background: rgba(255,255,255,0.05); padding: 18px; border-radius: 10px; border-left: 4px solid #ff6b35; margin-bottom: 24px;">' +
          '<strong style="color: #ffffff; display: block; margin-bottom: 8px; font-size: 14px;">Tell us about your requirement:</strong>' +
          '<p style="color: #e4e4e7; margin: 0; line-height: 1.65; font-size: 14px; white-space: pre-wrap;">' + escapeHtml(message) + '</p>' +
        '</div>' +
        
        '<div style="text-align: center; margin-top: 25px;">' +
          '<a href="mailto:' + safeEmail + '?subject=' + encodeURIComponent('Re: Project Inquiry - ' + service) + '" style="background: linear-gradient(135deg, #ff6b35 0%, #e8590c 100%); color: #ffffff; padding: 13px 28px; border-radius: 999px; text-decoration: none; font-weight: 700; font-size: 15px; display: inline-block; box-shadow: 0 4px 15px rgba(255, 107, 53, 0.4);">Reply to ' + safeName + '</a>' +
        '</div>' +
      '</div>';

    var plainText = 
      "New Project Consultation Received!\n\n" +
      "Client Name: " + name + "\n" +
      "Business Name: " + (business || "Not provided") + "\n" +
      "Email Address: " + email + "\n" +
      "Phone / WhatsApp: " + (phone || "Not provided") + "\n" +
      "Service Required: " + service + "\n" +
      "Requirement Tier: " + (requirementTier || "Not specified") + "\n" +
      "Estimated Budget: " + budget + "\n" +
      "Attached Files:\n  " + attachedPlain + "\n\n" +
      "--- Visitor Location & Attribution ---\n" +
      "Location: " + meta.location + "\n" +
      "IP Address: " + meta.ip + "\n" +
      "Timezone / Mode: " + meta.timezone + " (" + meta.currency + ")\n" +
      "Source Page: " + meta.sourcePage + "\n" +
      "Referrer: " + meta.referrer + "\n\n" +
      "Tell us about your requirement:\n" + message + "\n\n" +
      "Recorded in your Google Sheet & Drive automatically.";

    var mailPayload = {
      to: recipient,
      subject: subject,
      body: plainText,
      htmlBody: htmlBody
    };
    var cleanReplyTo = String(email || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanReplyTo)) {
      mailPayload.replyTo = cleanReplyTo;
    }

    try {
      MailApp.sendEmail(mailPayload);
    } catch (replyErr) {
      if (mailPayload.replyTo) {
        delete mailPayload.replyTo;
        MailApp.sendEmail(mailPayload);
      } else {
        throw replyErr;
      }
    }
    return { sent: true };
  } catch (err) {
    Logger.log("Email notification error: " + err.toString());
    return { sent: false, error: err.toString() };
  }
}
