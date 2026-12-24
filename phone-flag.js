/**
 * Shared Phone Country Code & Flag Auto-Detection Module
 * Used on homepage (#contact) and /contact subpage.
 */
(function (global) {
  'use strict';

  var DEFAULT_GLOBE_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>';

  var COUNTRY_FLAGS = [
    { code: '+93', iso: 'af', name: 'Afghanistan' },
    { code: '+355', iso: 'al', name: 'Albania' },
    { code: '+213', iso: 'dz', name: 'Algeria' },
    { code: '+376', iso: 'ad', name: 'Andorra' },
    { code: '+244', iso: 'ao', name: 'Angola' },
    { code: '+1264', iso: 'ai', name: 'Anguilla' },
    { code: '+1268', iso: 'ag', name: 'Antigua & Barbuda' },
    { code: '+54', iso: 'ar', name: 'Argentina' },
    { code: '+374', iso: 'am', name: 'Armenia' },
    { code: '+297', iso: 'aw', name: 'Aruba' },
    { code: '+61', iso: 'au', name: 'Australia' },
    { code: '+43', iso: 'at', name: 'Austria' },
    { code: '+994', iso: 'az', name: 'Azerbaijan' },
    { code: '+1242', iso: 'bs', name: 'Bahamas' },
    { code: '+973', iso: 'bh', name: 'Bahrain' },
    { code: '+880', iso: 'bd', name: 'Bangladesh' },
    { code: '+1246', iso: 'bb', name: 'Barbados' },
    { code: '+375', iso: 'by', name: 'Belarus' },
    { code: '+32', iso: 'be', name: 'Belgium' },
    { code: '+501', iso: 'bz', name: 'Belize' },
    { code: '+229', iso: 'bj', name: 'Benin' },
    { code: '+1441', iso: 'bm', name: 'Bermuda' },
    { code: '+975', iso: 'bt', name: 'Bhutan' },
    { code: '+591', iso: 'bo', name: 'Bolivia' },
    { code: '+387', iso: 'ba', name: 'Bosnia & Herzegovina' },
    { code: '+267', iso: 'bw', name: 'Botswana' },
    { code: '+55', iso: 'br', name: 'Brazil' },
    { code: '+246', iso: 'io', name: 'British Indian Ocean Territory' },
    { code: '+1284', iso: 'vg', name: 'British Virgin Islands' },
    { code: '+673', iso: 'bn', name: 'Brunei' },
    { code: '+359', iso: 'bg', name: 'Bulgaria' },
    { code: '+226', iso: 'bf', name: 'Burkina Faso' },
    { code: '+257', iso: 'bi', name: 'Burundi' },
    { code: '+855', iso: 'kh', name: 'Cambodia' },
    { code: '+237', iso: 'cm', name: 'Cameroon' },
    { code: '+1', iso: 'us', name: 'USA / Canada' },
    { code: '+238', iso: 'cv', name: 'Cape Verde' },
    { code: '+1345', iso: 'ky', name: 'Cayman Islands' },
    { code: '+236', iso: 'cf', name: 'Central African Republic' },
    { code: '+235', iso: 'td', name: 'Chad' },
    { code: '+56', iso: 'cl', name: 'Chile' },
    { code: '+86', iso: 'cn', name: 'China' },
    { code: '+57', iso: 'co', name: 'Colombia' },
    { code: '+269', iso: 'km', name: 'Comoros' },
    { code: '+242', iso: 'cg', name: 'Congo - Brazzaville' },
    { code: '+243', iso: 'cd', name: 'Congo - Kinshasa' },
    { code: '+682', iso: 'ck', name: 'Cook Islands' },
    { code: '+506', iso: 'cr', name: 'Costa Rica' },
    { code: '+225', iso: 'ci', name: "Cote d'Ivoire" },
    { code: '+385', iso: 'hr', name: 'Croatia' },
    { code: '+53', iso: 'cu', name: 'Cuba' },
    { code: '+599', iso: 'cw', name: 'Curacao' },
    { code: '+357', iso: 'cy', name: 'Cyprus' },
    { code: '+420', iso: 'cz', name: 'Czech Republic' },
    { code: '+45', iso: 'dk', name: 'Denmark' },
    { code: '+253', iso: 'dj', name: 'Djibouti' },
    { code: '+1767', iso: 'dm', name: 'Dominica' },
    { code: '+1809', iso: 'do', name: 'Dominican Republic' },
    { code: '+1829', iso: 'do', name: 'Dominican Republic' },
    { code: '+1849', iso: 'do', name: 'Dominican Republic' },
    { code: '+593', iso: 'ec', name: 'Ecuador' },
    { code: '+20', iso: 'eg', name: 'Egypt' },
    { code: '+503', iso: 'sv', name: 'El Salvador' },
    { code: '+240', iso: 'gq', name: 'Equatorial Guinea' },
    { code: '+291', iso: 'er', name: 'Eritrea' },
    { code: '+372', iso: 'ee', name: 'Estonia' },
    { code: '+268', iso: 'sz', name: 'Eswatini' },
    { code: '+251', iso: 'et', name: 'Ethiopia' },
    { code: '+500', iso: 'fk', name: 'Falkland Islands' },
    { code: '+298', iso: 'fo', name: 'Faroe Islands' },
    { code: '+679', iso: 'fj', name: 'Fiji' },
    { code: '+358', iso: 'fi', name: 'Finland' },
    { code: '+33', iso: 'fr', name: 'France' },
    { code: '+594', iso: 'gf', name: 'French Guiana' },
    { code: '+689', iso: 'pf', name: 'French Polynesia' },
    { code: '+241', iso: 'ga', name: 'Gabon' },
    { code: '+220', iso: 'gm', name: 'Gambia' },
    { code: '+995', iso: 'ge', name: 'Georgia' },
    { code: '+49', iso: 'de', name: 'Germany' },
    { code: '+233', iso: 'gh', name: 'Ghana' },
    { code: '+350', iso: 'gi', name: 'Gibraltar' },
    { code: '+30', iso: 'gr', name: 'Greece' },
    { code: '+299', iso: 'gl', name: 'Greenland' },
    { code: '+1473', iso: 'gd', name: 'Grenada' },
    { code: '+590', iso: 'gp', name: 'Guadeloupe' },
    { code: '+1671', iso: 'gu', name: 'Guam' },
    { code: '+502', iso: 'gt', name: 'Guatemala' },
    { code: '+224', iso: 'gn', name: 'Guinea' },
    { code: '+245', iso: 'gw', name: 'Guinea-Bissau' },
    { code: '+592', iso: 'gy', name: 'Guyana' },
    { code: '+509', iso: 'ht', name: 'Haiti' },
    { code: '+504', iso: 'hn', name: 'Honduras' },
    { code: '+852', iso: 'hk', name: 'Hong Kong' },
    { code: '+36', iso: 'hu', name: 'Hungary' },
    { code: '+354', iso: 'is', name: 'Iceland' },
    { code: '+91', iso: 'in', name: 'India' },
    { code: '+62', iso: 'id', name: 'Indonesia' },
    { code: '+98', iso: 'ir', name: 'Iran' },
    { code: '+964', iso: 'iq', name: 'Iraq' },
    { code: '+353', iso: 'ie', name: 'Ireland' },
    { code: '+972', iso: 'il', name: 'Israel' },
    { code: '+39', iso: 'it', name: 'Italy' },
    { code: '+1876', iso: 'jm', name: 'Jamaica' },
    { code: '+81', iso: 'jp', name: 'Japan' },
    { code: '+962', iso: 'jo', name: 'Jordan' },
    { code: '+7', iso: 'kz', name: 'Kazakhstan / Russia' },
    { code: '+254', iso: 'ke', name: 'Kenya' },
    { code: '+686', iso: 'ki', name: 'Kiribati' },
    { code: '+383', iso: 'xk', name: 'Kosovo' },
    { code: '+965', iso: 'kw', name: 'Kuwait' },
    { code: '+996', iso: 'kg', name: 'Kyrgyzstan' },
    { code: '+856', iso: 'la', name: 'Laos' },
    { code: '+371', iso: 'lv', name: 'Latvia' },
    { code: '+961', iso: 'lb', name: 'Lebanon' },
    { code: '+266', iso: 'ls', name: 'Lesotho' },
    { code: '+231', iso: 'lr', name: 'Liberia' },
    { code: '+218', iso: 'ly', name: 'Libya' },
    { code: '+423', iso: 'li', name: 'Liechtenstein' },
    { code: '+370', iso: 'lt', name: 'Lithuania' },
    { code: '+352', iso: 'lu', name: 'Luxembourg' },
    { code: '+853', iso: 'mo', name: 'Macau' },
    { code: '+389', iso: 'mk', name: 'North Macedonia' },
    { code: '+261', iso: 'mg', name: 'Madagascar' },
    { code: '+265', iso: 'mw', name: 'Malawi' },
    { code: '+60', iso: 'my', name: 'Malaysia' },
    { code: '+960', iso: 'mv', name: 'Maldives' },
    { code: '+223', iso: 'ml', name: 'Mali' },
    { code: '+356', iso: 'mt', name: 'Malta' },
    { code: '+692', iso: 'mh', name: 'Marshall Islands' },
    { code: '+596', iso: 'mq', name: 'Martinique' },
    { code: '+222', iso: 'mr', name: 'Mauritania' },
    { code: '+230', iso: 'mu', name: 'Mauritius' },
    { code: '+262', iso: 're', name: 'Mayotte / Reunion' },
    { code: '+52', iso: 'mx', name: 'Mexico' },
    { code: '+691', iso: 'fm', name: 'Micronesia' },
    { code: '+373', iso: 'md', name: 'Moldova' },
    { code: '+377', iso: 'mc', name: 'Monaco' },
    { code: '+976', iso: 'mn', name: 'Mongolia' },
    { code: '+382', iso: 'me', name: 'Montenegro' },
    { code: '+1664', iso: 'ms', name: 'Montserrat' },
    { code: '+212', iso: 'ma', name: 'Morocco' },
    { code: '+258', iso: 'mz', name: 'Mozambique' },
    { code: '+95', iso: 'mm', name: 'Myanmar' },
    { code: '+264', iso: 'na', name: 'Namibia' },
    { code: '+674', iso: 'nr', name: 'Nauru' },
    { code: '+977', iso: 'np', name: 'Nepal' },
    { code: '+31', iso: 'nl', name: 'Netherlands' },
    { code: '+687', iso: 'nc', name: 'New Caledonia' },
    { code: '+64', iso: 'nz', name: 'New Zealand' },
    { code: '+505', iso: 'ni', name: 'Nicaragua' },
    { code: '+227', iso: 'ne', name: 'Niger' },
    { code: '+234', iso: 'ng', name: 'Nigeria' },
    { code: '+683', iso: 'nu', name: 'Niue' },
    { code: '+850', iso: 'kp', name: 'North Korea' },
    { code: '+1670', iso: 'mp', name: 'Northern Mariana Islands' },
    { code: '+47', iso: 'no', name: 'Norway' },
    { code: '+968', iso: 'om', name: 'Oman' },
    { code: '+92', iso: 'pk', name: 'Pakistan' },
    { code: '+680', iso: 'pw', name: 'Palau' },
    { code: '+970', iso: 'ps', name: 'Palestine' },
    { code: '+507', iso: 'pa', name: 'Panama' },
    { code: '+675', iso: 'pg', name: 'Papua New Guinea' },
    { code: '+595', iso: 'py', name: 'Paraguay' },
    { code: '+51', iso: 'pe', name: 'Peru' },
    { code: '+63', iso: 'ph', name: 'Philippines' },
    { code: '+48', iso: 'pl', name: 'Poland' },
    { code: '+351', iso: 'pt', name: 'Portugal' },
    { code: '+1787', iso: 'pr', name: 'Puerto Rico' },
    { code: '+1939', iso: 'pr', name: 'Puerto Rico' },
    { code: '+974', iso: 'qa', name: 'Qatar' },
    { code: '+40', iso: 'ro', name: 'Romania' },
    { code: '+250', iso: 'rw', name: 'Rwanda' },
    { code: '+685', iso: 'ws', name: 'Samoa' },
    { code: '+378', iso: 'sm', name: 'San Marino' },
    { code: '+239', iso: 'st', name: 'Sao Tome & Principe' },
    { code: '+966', iso: 'sa', name: 'Saudi Arabia' },
    { code: '+221', iso: 'sn', name: 'Senegal' },
    { code: '+381', iso: 'rs', name: 'Serbia' },
    { code: '+248', iso: 'sc', name: 'Seychelles' },
    { code: '+232', iso: 'sl', name: 'Sierra Leone' },
    { code: '+65', iso: 'sg', name: 'Singapore' },
    { code: '+1721', iso: 'sx', name: 'Sint Maarten' },
    { code: '+421', iso: 'sk', name: 'Slovakia' },
    { code: '+386', iso: 'si', name: 'Slovenia' },
    { code: '+677', iso: 'sb', name: 'Solomon Islands' },
    { code: '+252', iso: 'so', name: 'Somalia' },
    { code: '+27', iso: 'za', name: 'South Africa' },
    { code: '+82', iso: 'kr', name: 'South Korea' },
    { code: '+211', iso: 'ss', name: 'South Sudan' },
    { code: '+34', iso: 'es', name: 'Spain' },
    { code: '+94', iso: 'lk', name: 'Sri Lanka' },
    { code: '+1869', iso: 'kn', name: 'St. Kitts & Nevis' },
    { code: '+1758', iso: 'lc', name: 'St. Lucia' },
    { code: '+1784', iso: 'vc', name: 'St. Vincent & Grenadines' },
    { code: '+249', iso: 'sd', name: 'Sudan' },
    { code: '+597', iso: 'sr', name: 'Suriname' },
    { code: '+46', iso: 'se', name: 'Sweden' },
    { code: '+41', iso: 'ch', name: 'Switzerland' },
    { code: '+963', iso: 'sy', name: 'Syria' },
    { code: '+886', iso: 'tw', name: 'Taiwan' },
    { code: '+992', iso: 'tj', name: 'Tajikistan' },
    { code: '+255', iso: 'tz', name: 'Tanzania' },
    { code: '+66', iso: 'th', name: 'Thailand' },
    { code: '+670', iso: 'tl', name: 'Timor-Leste' },
    { code: '+228', iso: 'tg', name: 'Togo' },
    { code: '+676', iso: 'to', name: 'Tonga' },
    { code: '+1868', iso: 'tt', name: 'Trinidad & Tobago' },
    { code: '+216', iso: 'tn', name: 'Tunisia' },
    { code: '+90', iso: 'tr', name: 'Turkey' },
    { code: '+993', iso: 'tm', name: 'Turkmenistan' },
    { code: '+1649', iso: 'tc', name: 'Turks & Caicos Islands' },
    { code: '+688', iso: 'tv', name: 'Tuvalu' },
    { code: '+256', iso: 'ug', name: 'Uganda' },
    { code: '+380', iso: 'ua', name: 'Ukraine' },
    { code: '+971', iso: 'ae', name: 'United Arab Emirates' },
    { code: '+44', iso: 'gb', name: 'United Kingdom' },
    { code: '+598', iso: 'uy', name: 'Uruguay' },
    { code: '+1340', iso: 'vi', name: 'U.S. Virgin Islands' },
    { code: '+998', iso: 'uz', name: 'Uzbekistan' },
    { code: '+678', iso: 'vu', name: 'Vanuatu' },
    { code: '+379', iso: 'va', name: 'Vatican City' },
    { code: '+58', iso: 've', name: 'Venezuela' },
    { code: '+84', iso: 'vn', name: 'Vietnam' },
    { code: '+967', iso: 'ye', name: 'Yemen' },
    { code: '+260', iso: 'zm', name: 'Zambia' },
    { code: '+263', iso: 'zw', name: 'Zimbabwe' }
  ];

  // Match longer dial codes before shorter prefixes (+1868 before +1, +971 before +9)
  COUNTRY_FLAGS.sort(function (a, b) {
    return b.code.length - a.code.length;
  });

  function detectInitialCountry() {
    try {
      var urlParams = new URLSearchParams(global.location.search);
      var forced = (
        urlParams.get('currency') ||
        urlParams.get('curr') ||
        urlParams.get('geo') ||
        urlParams.get('country') ||
        ''
      ).toUpperCase();
      if (forced === 'USD' || forced === 'US') return false;
      if (forced === 'INR' || forced === 'IN') return true;
    } catch (e) {}

    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      var offset = new Date().getTimezoneOffset();
      var lang = (navigator.language || '').toLowerCase();
      var languages = (navigator.languages || []).map(function (l) {
        return l.toLowerCase();
      });

      if (
        tz.indexOf('Calcutta') !== -1 ||
        tz.indexOf('Kolkata') !== -1 ||
        offset === -330 ||
        lang.indexOf('-in') !== -1 ||
        languages.some(function (l) {
          return l.indexOf('-in') !== -1;
        })
      ) {
        return true;
      }
    } catch (e) {}

    return false;
  }

  function initPhoneFlagDetector(options) {
    var opts = options || {};
    var phoneInput = opts.phoneInput || document.getElementById('lead-phone');
    var flagIcon = opts.flagIcon || document.getElementById('phone-flag-icon');
    var onCurrencyChange = typeof opts.onCurrencyChange === 'function' ? opts.onCurrencyChange : null;

    if (!phoneInput || !flagIcon) return null;

    var currentDefault = {
      code: '+1',
      iso: 'us',
      name: 'USA / Canada',
      placeholder: '+1 (555) 000-0000'
    };

    function updateFlag() {
      var val = phoneInput.value.trim().replace(/\s+/g, '');
      if (!val) {
        flagIcon.innerHTML =
          '<img src="https://flagcdn.com/w40/' +
          currentDefault.iso +
          '.png" class="flag-img" alt="' +
          currentDefault.name +
          '" decoding="async">';
        flagIcon.title = currentDefault.name + ' (' + currentDefault.code + ')';
        return;
      }

      if (val.charAt(0) !== '+') {
        val = '+' + val;
      }

      var match = null;
      for (var i = 0; i < COUNTRY_FLAGS.length; i++) {
        if (val.indexOf(COUNTRY_FLAGS[i].code) === 0) {
          match = COUNTRY_FLAGS[i];
          break;
        }
      }

      if (match) {
        flagIcon.innerHTML =
          '<img src="https://flagcdn.com/w40/' +
          match.iso +
          '.png" class="flag-img" alt="' +
          match.name +
          '" decoding="async" onerror="this.style.display=\'none\'">';
        flagIcon.title = match.name + ' (' + match.code + ')';

        if (onCurrencyChange) {
          onCurrencyChange(match.code === '+91' ? 'INR' : 'USD');
        }
      } else {
        flagIcon.innerHTML = DEFAULT_GLOBE_SVG;
        flagIcon.removeAttribute('title');

        if (val.length >= 2 && val.indexOf('+91') !== 0 && onCurrencyChange) {
          onCurrencyChange('USD');
        }
      }
    }

    function setCountry(isIndia) {
      currentDefault = isIndia
        ? {
            code: '+91',
            iso: 'in',
            name: 'India',
            placeholder: '+91 98765 43210'
          }
        : {
            code: '+1',
            iso: 'us',
            name: 'USA / Canada',
            placeholder: '+1 (555) 000-0000'
          };

      phoneInput.placeholder = currentDefault.placeholder;

      var currentVal = phoneInput.value.trim();
      if (
        !currentVal ||
        currentVal === '+' ||
        currentVal === '+1' ||
        currentVal === '+91'
      ) {
        phoneInput.value = '';
        updateFlag();
      }
    }

    function ensurePrefix() {
      if (!phoneInput.value.trim()) {
        phoneInput.value = currentDefault.code + ' ';
        updateFlag();
      }
      if (phoneInput.value === currentDefault.code + ' ') {
        setTimeout(function () {
          try {
            var len = phoneInput.value.length;
            phoneInput.setSelectionRange(len, len);
          } catch (e) {}
        }, 10);
      }
    }

    phoneInput.addEventListener('focus', ensurePrefix);
    phoneInput.addEventListener('click', ensurePrefix);

    phoneInput.addEventListener('keydown', function (e) {
      if (
        e.key === 'Backspace' ||
        e.key === 'Delete' ||
        e.key === 'Tab' ||
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight' ||
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown' ||
        e.key === 'Home' ||
        e.key === 'End' ||
        e.key === 'Enter' ||
        e.key === 'Escape' ||
        e.ctrlKey ||
        e.metaKey
      ) {
        if (
          e.key === 'Backspace' &&
          phoneInput.selectionStart <= 1 &&
          phoneInput.selectionEnd <= 1 &&
          phoneInput.value.charAt(0) === '+' &&
          phoneInput.value.length === 1
        ) {
          e.preventDefault();
        }
        return;
      }

      if (e.key === '+' && (phoneInput.selectionStart === 0 || phoneInput.value.indexOf('+') === -1)) {
        return;
      }

      if (/^[0-9\s\-]$/.test(e.key)) {
        return;
      }

      e.preventDefault();
    });

    phoneInput.addEventListener('input', function () {
      var val = phoneInput.value;
      if (!val) {
        updateFlag();
        return;
      }

      var clean =
        val.charAt(0) === '+'
          ? '+' + val.slice(1).replace(/[^0-9\s\-]/g, '')
          : '+' + val.replace(/[^0-9\s\-]/g, '');

      if (phoneInput.value !== clean) {
        phoneInput.value = clean;
      }
      updateFlag();
    });

    phoneInput.addEventListener('blur', function () {
      var val = phoneInput.value.trim();
      if (val === '+' || val === currentDefault.code) {
        phoneInput.value = '';
        updateFlag();
      }
    });

    global.__setPhoneCountry = setCountry;
    setCountry(detectInitialCountry());

    if (opts.autoGeo) {
      var hasForcedParam = false;
      try {
        var sp = new URLSearchParams(global.location.search);
        hasForcedParam = !!(sp.get('currency') || sp.get('curr') || sp.get('geo') || sp.get('country'));
      } catch (e) {}

      if (!hasForcedParam) {
        fetch('https://api.country.is', {
          signal: typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(2500) : undefined
        })
          .then(function (res) {
            return res.ok ? res.json() : null;
          })
          .then(function (data) {
            if (data && data.country) {
              var isIn = data.country === 'IN';
              setCountry(isIn);
              if (onCurrencyChange) onCurrencyChange(isIn ? 'INR' : 'USD');
            }
          })
          .catch(function () {});
      }
    }

    return {
      setCountry: setCountry,
      updateFlag: updateFlag,
      detectInitialCountry: detectInitialCountry
    };
  }

  global.initPhoneFlagDetector = initPhoneFlagDetector;
})(window);
