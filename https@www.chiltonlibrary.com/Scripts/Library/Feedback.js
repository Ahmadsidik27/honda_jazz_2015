var cl_feedback = {
    Initiated: false,
    Init: function () {
        $("#cl-feedback-message").on("propertychange input", this.OnChange);
        $("#cl-submit-feedback").on("click", this.OnSubmit);
        $("#thumbDown").on("click", this.ShowModal);
        $("#thumbUp").on("click", function (e) {
            cl_feedback.Slide();
            if ($(this).hasClass("active") === false) {
                cl_feedback.OnSubmit(this);
            }
        });

        for (i = 1; i <= 5; i++) {
            $("#star" + i).on("click", function (e) {
                if ($(this).hasClass("active") === false) {
                    cl_feedback.OnSubmit(this);
                }
            });
        }

        $(".btn-comment").on("click", function () {
            cl_feedback.ShowModal(true);
        });

        $("#feedback-tab").on("click", function (e) {
            cl_feedback.Slide();
            e.stopPropagation();
        });

        $("#feedback-form").on("click", function (e) {
            e.stopPropagation();
        });

        $(document).on("click", function () {
            var isVisible = $('#feedback-form').is(":visible");
            if (isVisible === true) {
                cl_feedback.Slide();
            }
        });

        this.Initiated = true;
    },
    Slide: function () {
        $("#feedback-form").toggle("slide");
    },
    ShowModal: function (aaep) {
        $("#cl-ty").hide();
        $(".cl-modal-controls").show();
        $("#cl-submit-feedback").show();
        $("#cl-feedback-message").val("");
        var title = "Help us build a better site.";
        var message = "Please share your comments and rate this repair article. We value your opinion and use your feedback to improve our product.";
        if (aaep === true) {
            title = "Ask our experts."
            message = "Have questions? Need help pinpointing a problem? Ask one of our experts. Send your questions or give us a call at <a href='tel:+16109183900'>610-918-3900</a>";
            $(".cl-email").show();
        }
        else {
            $(".cl-email").hide();
        }

        $("#modal-title").html(title);
        $("#cl-thankyou-message").html(message);
        $("#cl-feedback-mdl").modal();
    },
    ShowThankYou: function () {
        $(".cl-modal-controls").hide();
        $("#cl-submit-feedback").hide();
        $("#modal-title").html("Thank you!");
        $("#cl-ty").show();
        $("#cl-ty").html("<p style='padding: 15px'><h5>Thank you for visiting ChiltonLibrary.<br/>A Chilton team member will return a reply shortly.</h5></p>");
        setTimeout(function () {
            $("#cl-feedback-mdl").modal('hide');
        }, 5000);
    },
    ShowFeedback: function () {
        $("#feedback-tab").removeClass('cl-hidden');
    },
    ShowRating: function () {
        $("#cl-rate").removeClass('cl-hidden');
    },
    HideFeedback: function () {
        $("#feedback-tab").addClass('cl-hidden');
    },
    HideRating: function () {
        $("#cl-rate").addClass('cl-hidden');
    },
    OnSubmit: function (obj, e) {
        $(".active").removeClass("active");
        $(obj).addClass("active");

        if (cl_feedback.Validate() === true) {
            var formData = {};
            $.map($("#cl-feedback").serializeArray(), function (n, i) {
                formData[n['name']] = n['value'];
            });
            if (formData["rating"] === undefined)
                formData["rating"] = "0";
            formData["tocId"] = this.TocId;
            formData["articleId"] = this.ArticleId;
            formData["bvid"] = this.Bvid;
            formData["catId"] = this.CatId;
            formData["url"] = window.location.href;

            var len = $("#cl-feedback-message").val().length;
            $.ajax({
                type: "POST",
                data: JSON.stringify(formData),
                url: "../../../api/Feedback/SubmitFeedback",
                contentType: "application/json",
                success: function () {
                    if (len > 0) {
                        cl_feedback.ShowThankYou();
                    }
                }
            });
        }

        if (e) {
            e.preventDefault();
            return false;
        }
    },
    OnChange: function () {
        var cl_fb = $(this);
        var cl_m = cl_fb[0].maxLength || cl_fb.attr("maxlength") || cl_fb.context.maxLength;
        var cl_l = cl_fb.val().length;
        var cl_cntr = $('#cl-feedback-message-cnt');
        cl_cntr.text(cl_l >= cl_m ? ' you have reached the limit' : (cl_m - cl_l) + ' characters left');
    },
    Validate: function () {
        var email_regex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/i;
        var emailCtrl = $("#cl_email");

        if (emailCtrl.is(":hidden") === true) {
            return true;
        }

        var div = emailCtrl.closest("div");
        if (!email_regex.test(emailCtrl.val())) {
            div.removeClass("has-success");
            $("#glypcnEmail").remove();
            div.addClass("has-error has-feedback");
            div.append('<span id="glypcnEmail" class="glyphicon glyphicon-remove form-control-feedback"></span>');
            return false;
        }
        else {
            div.removeClass("has-error");
            $("#glypcnEmail").remove();
            div.addClass("has-success has-feedback");
            div.append('<span id="glypcnEmail" class="glyphicon glyphicon-ok form-control-feedback"></span>');
            return true;
        }
    },
    TocId: 0,
    ArticleId: 0,
    Bvid: 0,
    CatId: 0
};

$(document).ready(function () {
    cl_feedback.Init();

    if (typeof (rprModel) != "undefined") {
        cl_feedback.TocId = rprModel.TocId;
        cl_feedback.ArticleId = rprModel.ArticleId;
        cl_feedback.Bvid = rprModel.Bvid;
    }

    if (cl_feedback.ArticleId > 0) {
        var cl_fb_ctrl = cl_feedback || {};
        if (cl_fb_ctrl.Initiated) {
            cl_fb_ctrl.ShowFeedback();
            cl_fb_ctrl.ShowRating();
        }
    }
    else {
        var cl_fb_ctrl = cl_feedback || {};
        cl_fb_ctrl.HideRating();
        cl_fb_ctrl.HideFeedback();
    }
});