$(document).ready(function () {
    $("#dvProgressOverlay").show();

    $(document).ajaxStart(function () {
        $("#dvProgressOverlay").show();
    });

    $(document).ajaxComplete(function () {
        $("#dvProgressOverlay").hide();
    });

    $(document).ajaxError(function (event, jqxhr, settings, thrownError) {
        $("#dvProgressOverlay").hide();
    });

    $(".toc-mnu-item").on("click", function (e) {
        window.location = $(this).data("url");
    });

    setTimeout(function () { $("#dvProgressOverlay").hide(); }, 3000);
});

$(window).on('load', function () {
    $("#dvProgressOverlay").hide();
    if (document.location.search.indexOf('&t=') > 0) {
        document.querySelector('#dvContent').scrollIntoView({
            behavior: 'smooth'
        });
    }
});

function handleError(errorMessage) {
    alert("An unexpected error has occurred: \r\n \r\n" + errorMessage);
}

function hasNoError(returnData) {
    if (returnData.HasError) {
        handleError(returnData.ErrorMessage);
        return false;
    }
    else {
        return true;
    }
}

function callService(methodName, inputObject, successCallback) {
    var input = null;

    if (!(inputObject === undefined)) {
        if (inputObject != null)
            input = jQuery.param(inputObject);
    }

    $.ajax(
		{
		    url: client_home_path + '/services/' + methodName,
		    success: successCallback,
		    headers: { ajax: "TRUE" },
		    error: function (xhr, err, e) {
		        if (err == 'error')
		            if (e == 'Unauthorized') {
		                location = 'Auth/UNAUTH';
		                return;
		            }

		        try {
		            var wasAborted = !xhr.getAllResponseHeaders();

		            if (xhr.statusText != "OK" && !wasAborted)
		                alert(jQuery.parseJSON(xhr.responseText).Message);
		        }
		        catch (exc) {
		            alert("Error: " + xhr.statusText + "\nResponse:" + xhr.responseText + "\nWasAborted: " + wasAborted.toString());
		        }
		    },
		    data: input,
		    type: "GET",
		    dataType: "json",
		    contentType: "application/json"
		}
	);
}

function setCookie(cname, cvalue, exdays) {
    var d = new Date();
    d.setTime(d.getTime() + (exdays * 24 * 60 * 60 * 1000));
    var expires = "expires=" + d.toUTCString();
    document.cookie = cname + "=" + cvalue + "; " + expires + '; ' + 'path=/';
}

function getCookie(cname) {
    var name = cname + "=";
    var ca = document.cookie.split(';');
    for (var i = 0; i < ca.length; i++) {
        var c = ca[i];
        while (c.charAt(0) == ' ') c = c.substring(1);
        if (c.indexOf(name) == 0) return c.substring(name.length, c.length);
    }
    return "";
}

function deleteAllCookies() {
    var cookies = document.cookie.split(";");

    for (var i = 0; i < cookies.length; i++) {
        var cookie = cookies[i];
        var eqPos = cookie.indexOf("=");
        var name = eqPos > -1 ? cookie.substr(0, eqPos) : cookie;
        document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
    }
}

function scrollUpTo(parentContainer, element) {
    var position = $(element).offset().top - $(parentContainer).offset().top;
    $(parentContainer).animate({
        scrollTop: position
    }, 400);
}