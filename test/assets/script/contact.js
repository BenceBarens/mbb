document.getElementById("contactForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const form = this;
    const formData = new FormData(form);
    const isEnglish = window.location.pathname.includes("/en/");

    fetch(form.action, {
        method: "POST",
        body: formData,
        headers: { 'Accept': 'application/json' }
    }).then(response => {
        if (response.ok) {
            form.style.display = "none";
            document.getElementById("responseMessage").style.display = "flex";
        } else {
            alert(
                isEnglish
                    ? "Something seems to have gone wrong. Please try again or send your email to hello@bencebarens.nl."
                    : "Er lijkt iets mis te zijn gegaan. Probeer het opnieuw of stuur je mailtje naar hello@bencebarens.nl."
            );
        }
    }).catch(error => {
        console.error(isEnglish ? "Submission error:" : "Verzendfout:", error);
        alert(
            isEnglish
                ? "Sending failed. Please try again."
                : "Verzenden mislukt. Probeer het opnieuw."
        );
    });
});