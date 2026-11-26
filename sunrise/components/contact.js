(function(){
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/* contact.jsx — ContactForm (validation + success) + Footer */

function Field({
  k,
  label,
  type = "text",
  req,
  full,
  ph,
  value,
  onChange,
  err
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "field" + (full ? " field--full" : "") + (err ? " has-error" : "")
  }, /*#__PURE__*/React.createElement("label", null, label, " ", req && /*#__PURE__*/React.createElement("span", {
    className: "req"
  }, "*")), /*#__PURE__*/React.createElement("input", {
    type: type,
    value: value,
    onChange: onChange,
    placeholder: ph,
    "aria-label": label
  }), err && /*#__PURE__*/React.createElement("span", {
    className: "field__err"
  }, err));
}
function ContactForm() {
  const [type, setType] = useState("Residential");
  const [sent, setSent] = useState(false);
  const [vals, setVals] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    service: "",
    message: ""
  });
  const [errs, setErrs] = useState({});
  const [sending, setSending] = useState(false);
  const [submitErr, setSubmitErr] = useState("");
  // How soon, and whether insurance is involved: both optional, both go to the CRM and into the email.
  const [timing, setTiming] = useState("");
  const [insurance, setInsurance] = useState("Not sure");
  // Roof photos (up to 8). They go to the CRM after the request itself, made small in the browser first.
  const [photos, setPhotos] = useState([]);
  const addPhotos = e => {
    const picked = Array.from(e.target.files || []).filter(f => /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic|heif)$/i.test(f.name));
    setPhotos(was => was.concat(picked).slice(0, 8));
    e.target.value = "";
  };
  const set = k => e => setVals(v => ({
    ...v,
    [k]: e.target.value
  }));
  const submit = async e => {
    e.preventDefault();
    const er = {};
    if (!vals.name.trim()) er.name = "Please enter your name";
    if (!/^[\d\s()+-]{7,}$/.test(vals.phone)) er.phone = "Enter a valid phone number";
    if (!/^\S+@\S+\.\S+$/.test(vals.email)) er.email = "Enter a valid email";
    if (!vals.service) er.service = "Choose a service";
    setErrs(er);
    if (Object.keys(er).length > 0) return;
    setSending(true);
    setSubmitErr("");

    // First-touch attribution / CRM (best-effort — never blocks the email).
    try {
      if (window.PursuitAttribution) {
        const sentToCrm = window.PursuitAttribution.submit({
          name: vals.name,
          phone: vals.phone,
          email: vals.email,
          address: vals.address,
          service: vals.service,
          message: vals.message,
          property_type: type,
          timing: timing,
          insurance: insurance,
          photo_count: photos.length
        });
        // The photos follow once the CRM has the person. Never in the way of the request.
        if (photos.length && sentToCrm && sentToCrm.then && window.PursuitAttribution.addPhotos) {
          sentToCrm.then(answer => window.PursuitAttribution.addPhotos(answer, photos)).catch(() => {});
        }
      }
    } catch (err) {}

    // Web3Forms → still delivers to sunriseroofer@outlook.com (the inbox tied to
    // the access key below; change it in the Web3Forms dashboard, not here).
    // the original roofwithsunrise.com contact form used and is what actually
    // delivers the lead. Only show success when the email truly goes out.
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          access_key: "bb31a1fd-2cf0-4ea5-8920-18cad8059ed4",
          subject: "New Roofing Estimate Request - Sunrise Roofers",
          from_name: "Sunrise Roofers Website",
          property_type: type,
          name: vals.name,
          phone: vals.phone,
          email: vals.email,
          address: vals.address,
          service: vals.service,
          timing: timing || "Not said",
          insurance: insurance,
          photos: photos.length ? photos.length + " added - see them on the customer in the CRM" : "None",
          message: vals.message
        })
      });
      const result = await res.json();
      if (result.success) {
        try {
          if (typeof window.gtag === "function") {
            window.gtag("event", "generate_lead", {
              form_id: "contact-form",
              page_location: window.location.href
            });
          }
        } catch (err) {}
        setSent(true);
      } else {
        setSubmitErr(result.message || "Something went wrong sending your request. Please call or text 520-753-1758.");
      }
    } catch (err) {
      setSubmitErr("Couldn't send your request right now. Please call or text 520-753-1758 and we'll get right on it.");
    } finally {
      setSending(false);
    }
  };
  const F = p => /*#__PURE__*/React.createElement(Field, _extends({}, p, {
    value: vals[p.k],
    onChange: set(p.k),
    err: errs[p.k]
  }));
  return /*#__PURE__*/React.createElement("section", {
    className: "section",
    id: "contact"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "contact"
  }, /*#__PURE__*/React.createElement("div", {
    className: "contact__side"
  }, /*#__PURE__*/React.createElement("p", {
    className: "eyebrow"
  }, "Let's Talk"), /*#__PURE__*/React.createElement("h2", {
    className: "h2",
    style: {
      marginBottom: 16
    }
  }, "Let's Take a Look at Your Roof"), /*#__PURE__*/React.createElement("p", {
    className: "lead"
  }, "Tell us what's going on up there \u2014 an old roof that's due for replacement, a leak, or storm damage \u2014 and we'll get you on the books for a free inspection."), /*#__PURE__*/React.createElement("div", {
    className: "contact__info"
  }, /*#__PURE__*/React.createElement("div", {
    className: "contact__row"
  }, /*#__PURE__*/React.createElement("span", {
    className: "ic"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "phone"
  })), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("span", {
    className: "k"
  }, "Call or text"), /*#__PURE__*/React.createElement("span", {
    className: "v",
    style: {
      display: "block"
    }
  }, "520-753-1758"))), /*#__PURE__*/React.createElement("div", {
    className: "contact__row"
  }, /*#__PURE__*/React.createElement("span", {
    className: "ic"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "mail"
  })), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("span", {
    className: "k"
  }, "Email"), /*#__PURE__*/React.createElement("a", {
    className: "v",
    style: {
      display: "block"
    },
    href: "mailto:eddie@roofwithsunrise.com"
  }, "eddie@roofwithsunrise.com"))), /*#__PURE__*/React.createElement("div", {
    className: "contact__row"
  }, /*#__PURE__*/React.createElement("span", {
    className: "ic"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "pin"
  })), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("span", {
    className: "k"
  }, "Serving"), /*#__PURE__*/React.createElement("span", {
    className: "v",
    style: {
      display: "block"
    }
  }, "Tucson & all of Pima County"))), /*#__PURE__*/React.createElement("div", {
    className: "contact__row"
  }, /*#__PURE__*/React.createElement("span", {
    className: "ic"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "clock"
  })), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("span", {
    className: "k"
  }, "Hours"), /*#__PURE__*/React.createElement("span", {
    className: "v",
    style: {
      display: "block"
    }
  }, "Mon\u2013Fri 6\u20136 \xB7 Sat 8\u20134 \xB7 24/7 Emergency")))), /*#__PURE__*/React.createElement("div", {
    className: "contact__trust"
  }, /*#__PURE__*/React.createElement("span", {
    className: "ti"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "badge"
  }), " ROC #358079"), /*#__PURE__*/React.createElement("span", {
    className: "ti"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "shield"
  }), " Licensed & Insured"), /*#__PURE__*/React.createElement("span", {
    className: "ti"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "star"
  }), " 5-Star Rated on Google"))), /*#__PURE__*/React.createElement("div", {
    className: "contact__form"
  }, sent ? /*#__PURE__*/React.createElement("div", {
    className: "form-success"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ic"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "check-c"
  })), /*#__PURE__*/React.createElement("h3", null, "Request Received"), /*#__PURE__*/React.createElement("p", null, "Thanks, ", vals.name.split(" ")[0] || "there", "! We'll get back to you within a business day to set up your free inspection. If it's leaking right now, don't wait on email \u2014 call or text 520-753-1758."), /*#__PURE__*/React.createElement("button", {
    className: "btn btn--ghost btn--sm",
    style: {
      marginTop: 24
    },
    onClick: () => {
      setSent(false);
      setTiming("");
      setInsurance("Not sure");
      setPhotos([]);
      setVals({
        name: "",
        phone: "",
        email: "",
        address: "",
        service: "",
        message: ""
      });
    }
  }, "Submit Another Request")) : /*#__PURE__*/React.createElement("form", {
    className: "form-grid",
    onSubmit: submit,
    noValidate: true
  }, F({
    k: "name",
    label: "Full Name",
    req: true,
    ph: "Jane Doe"
  }), F({
    k: "phone",
    label: "Phone",
    type: "tel",
    req: true,
    ph: "(520) 555-0123"
  }), F({
    k: "email",
    label: "Email",
    type: "email",
    req: true,
    full: true,
    ph: "jane@email.com"
  }), F({
    k: "address",
    label: "Property Address",
    full: true,
    ph: "123 E Speedway Blvd, Tucson"
  }), /*#__PURE__*/React.createElement("div", {
    className: "field" + (errs.service ? " has-error" : "")
  }, /*#__PURE__*/React.createElement("label", null, "Service Needed ", /*#__PURE__*/React.createElement("span", {
    className: "req"
  }, "*")), /*#__PURE__*/React.createElement("select", {
    value: vals.service,
    onChange: set("service"),
    "aria-label": "Service Needed"
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "Select a service\u2026"), /*#__PURE__*/React.createElement("option", null, "Roof Replacement"), /*#__PURE__*/React.createElement("option", null, "Roof Repair"), /*#__PURE__*/React.createElement("option", null, "Metal Roof Installation"), /*#__PURE__*/React.createElement("option", null, "Tile Roofing"), /*#__PURE__*/React.createElement("option", null, "Flat Roof / Coatings"), /*#__PURE__*/React.createElement("option", null, "Commercial Roofing"), /*#__PURE__*/React.createElement("option", null, "Roof Inspection"), /*#__PURE__*/React.createElement("option", null, "Storm / Monsoon Damage")), errs.service && /*#__PURE__*/React.createElement("span", {
    className: "field__err"
  }, errs.service)), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Property Type"), /*#__PURE__*/React.createElement("div", {
    className: "seg"
  }, ["Residential", "Commercial"].map(t => /*#__PURE__*/React.createElement("button", {
    type: "button",
    key: t,
    className: type === t ? "is-on" : "",
    onClick: () => setType(t)
  }, t)))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "How Soon Do You Need It?"), /*#__PURE__*/React.createElement("select", {
    value: timing,
    onChange: e => setTiming(e.target.value),
    "aria-label": "How soon do you need it?"
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "Select a timeframe\u2026"), /*#__PURE__*/React.createElement("option", null, "As soon as possible"), /*#__PURE__*/React.createElement("option", null, "Within 1-2 weeks"), /*#__PURE__*/React.createElement("option", null, "Within a month"), /*#__PURE__*/React.createElement("option", null, "Just planning / getting quotes"))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Insurance Claim?"), /*#__PURE__*/React.createElement("div", {
    className: "seg"
  }, ["Yes", "No", "Not sure"].map(t => /*#__PURE__*/React.createElement("button", {
    type: "button",
    key: t,
    className: insurance === t ? "is-on" : "",
    onClick: () => setInsurance(t)
  }, t === "Not sure" ? "Unsure" : t)))), /*#__PURE__*/React.createElement("div", {
    className: "field field--full"
  }, /*#__PURE__*/React.createElement("label", null, "Message"), /*#__PURE__*/React.createElement("textarea", {
    value: vals.message,
    onChange: set("message"),
    placeholder: "Tell us what's going on with your roof\u2026",
    "aria-label": "Message"
  })), /*#__PURE__*/React.createElement("div", {
    className: "field field--full"
  }, /*#__PURE__*/React.createElement("label", null, "Photos (optional)"), /*#__PURE__*/React.createElement("label", {
    className: "upload",
    style: {
      position: "relative"
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "camera"
  }), " ", photos.length ? (photos.length === 1 ? "1 photo added" : photos.length + " photos added") + (photos.length < 8 ? " - tap to add more" : "") : "Tap to add photos of your roof", /*#__PURE__*/React.createElement("input", {
    type: "file",
    accept: "image/*",
    multiple: true,
    onChange: addPhotos,
    "aria-label": "Roof photos",
    style: {
      position: "absolute",
      width: 1,
      height: 1,
      opacity: 0,
      overflow: "hidden"
    }
  })), photos.length ? /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn--ghost btn--sm",
    style: {
      marginTop: 8
    },
    onClick: () => setPhotos([])
  }, "Remove photos") : null), /*#__PURE__*/React.createElement("div", {
    className: "field--full"
  }, submitErr && /*#__PURE__*/React.createElement("p", {
    className: "field__err",
    style: {
      marginBottom: 12,
      display: "block"
    }
  }, submitErr), /*#__PURE__*/React.createElement("button", {
    className: "btn btn--primary btn--block",
    type: "submit",
    disabled: sending
  }, sending ? "Sending…" : /*#__PURE__*/React.createElement(React.Fragment, null, "Request My Free Roof Estimate ", /*#__PURE__*/React.createElement(Icon, {
    name: "arrow"
  })))))))));
}
function Footer() {
  const U = slug => window.SUNRISE ? window.SUNRISE.url(slug) : "/" + slug;
  const col = (h, items) => /*#__PURE__*/React.createElement("div", {
    className: "footer__col"
  }, /*#__PURE__*/React.createElement("h4", null, h), items.map(x => /*#__PURE__*/React.createElement("a", {
    key: x.t,
    href: x.href || U(x.s)
  }, x.t)));
  return /*#__PURE__*/React.createElement("footer", {
    className: "footer",
    id: "footer"
  }, /*#__PURE__*/React.createElement(Roofline, null), /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "footer__main"
  }, /*#__PURE__*/React.createElement("div", {
    className: "footer__brand"
  }, /*#__PURE__*/React.createElement(Logo, null), /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("a", {
    href: "/"
  }, "Tucson roofers"), ", family-owned. Full roof replacement in tile, shingle and metal, plus repairs, coatings and commercial roofing \u2014 all built for the desert."), /*#__PURE__*/React.createElement("div", {
    className: "footer__socials"
  }, /*#__PURE__*/React.createElement("a", {
    href: "https://www.facebook.com/people/Sunrise-Roofers-LLC/61580211666613/",
    target: "_blank",
    rel: "noopener",
    "aria-label": "Facebook"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "fb"
  })), /*#__PURE__*/React.createElement("a", {
    href: "https://www.instagram.com/sunriseroofersllc/",
    target: "_blank",
    rel: "noopener",
    "aria-label": "Instagram"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "ig"
  })), /*#__PURE__*/React.createElement("a", {
    href: "https://www.google.com/maps?cid=2878962440155556072",
    target: "_blank",
    rel: "noopener",
    "aria-label": "Google"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "google"
  })), /*#__PURE__*/React.createElement("a", {
    href: "https://www.youtube.com/@Sunriseroofers520",
    target: "_blank",
    rel: "noopener",
    "aria-label": "YouTube"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "yt"
  })))), col("Roofing Services", [{
    t: "Roof Replacement",
    s: "roof-replacement"
  }, {
    t: "New Roof Installation",
    s: "roof-installation"
  }, {
    t: "Roof Repair",
    s: "roof-repair"
  }, {
    t: "Roof Inspection",
    s: "roof-inspection"
  }, {
    t: "Emergency Repair",
    s: "emergency-roof-repair"
  }, {
    t: "Storm Damage Repair",
    s: "storm-damage-roof-repair-tucson"
  }, {
    t: "Skylight Installation",
    s: "skylight-installation"
  }]), col("Roof Types", [{
    t: "Metal Roofing",
    s: "metal-roofing"
  }, {
    t: "Tile Roofing",
    s: "tile-roofing"
  }, {
    t: "Shingle Roofing",
    s: "shingle-roofing"
  }, {
    t: "Flat Roofing",
    s: "flat-roofing"
  }, {
    t: "Roof Coatings",
    s: "roof-coatings"
  }]), col("Service Areas", [{
    t: "Tucson",
    s: "roofing-tucson"
  }, {
    t: "Oro Valley",
    s: "roofing-oro-valley"
  }, {
    t: "Marana",
    s: "roofing-marana"
  }, {
    t: "Sahuarita / Green Valley",
    s: "roofing-sahuarita-green-valley"
  }, {
    t: "Vail",
    s: "roofing-vail-az"
  }, {
    t: "Residential",
    s: "residential-roofing"
  }, {
    t: "Commercial",
    s: "commercial-roofing"
  }]), col("Company", [{
    t: "About Us",
    s: "about"
  }, {
    t: "Roofing Projects",
    s: "portfolio"
  }, {
    t: "Recent Work",
    href: "/recent-work"
  }, {
    t: "Reviews",
    s: "reviews"
  }, {
    t: "Resources",
    s: "resources"
  }, {
    t: "Blog",
    href: "/blog"
  }, {
    t: "Contact",
    s: "contact"
  }])), /*#__PURE__*/React.createElement("div", {
    className: "footer__bottom"
  }, /*#__PURE__*/React.createElement("span", null, "\xA9 2026 Sunrise Roofers LLC. All rights reserved."), /*#__PURE__*/React.createElement("div", {
    className: "lic"
  }, /*#__PURE__*/React.createElement("span", null, "ROC #358079 \xB7 Licensed, Bonded & Insured"), /*#__PURE__*/React.createElement("span", null, "Tucson, Arizona")))));
}
Object.assign(window, {
  ContactForm,
  Footer
});
})();
