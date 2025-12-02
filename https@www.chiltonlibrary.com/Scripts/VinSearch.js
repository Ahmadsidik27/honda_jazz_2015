"use strict";

var cl_vin_search = {
    Init: function Init() {
        $(".btn-vin-search").on("click", this.ShowModal);

        $(".btn-vin-search-sub").on("click", cl_vin_search.OnSubmit);
        $("#vinSrchFrm").submit(function (e) {
            cl_vin_search.OnSubmit(e);
            e.preventDefault();
        });
    },
    ApiEndPoint: ($("body").data("rooturl") || "") + "/api/Nhtsa",
    ShowModal: function ShowModal() {
        $("#cl-vinsrch-mdl").modal();
    },
    OnSubmit: function OnSubmit(e, obj) {
        var vin = $("#cl_vin").val().replace("*", " ");
        if (e) {
            e.stopImmediatePropagation();
        }

        if (vin.length >= 3) {
            $("#dvProgressOverlay").show();
            $.ajax({
                type: "GET",
                url: cl_vin_search.ApiEndPoint + "/Vin/" + vin,
                headers: { ajax: "TRUE" },
                dataType: "json",
                contentType: "application/json",
                success: function success(vinDat) {
                    cl_vin_search.VinData = vinDat;
                    cl_vin_search.RenderVinData();

                    if (vinDat.Year > 0) {
                        var c = true;
                        cl_vin_search.GetRecalls(c);
                        cl_vin_search.GetComplaints(c);
                    }
                },
                error: function error(xhr, ajaxOptions, thrownError) { }
            }).always(function () {
                $("#dvProgressOverlay").hide();
            });
        }
    },
    RenderVinData: function RenderVinData() {
        var html = "";
        var data = cl_vin_search.VinData;
        if (data.Year > 0) {
            html = "<div class=\"row\"><div class=\"col-md-5\"><a href=\"#\" onclick=\"vehicleSelected(" + data.BVID + ")\" title=\"Select vehicle\"><h4><i class=\"fa fa-plus-circle\" aria-hidden=\"true\"></i> " + data.Year + " - " + data.Make + " " + data.Model + "</h4></a></div><div class=\"col-md-3 cl-rcl\"><i class=\"fa fa-spinner fa-spin fa-1 fa-fw\" aria-hidden=\"true\"></i><span class=\"sr-only\">Loading...</span></div><div class=\"col-md-3 cl-cmp\"><i class=\"fa fa-spinner fa-spin fa-1 fa-fw\" aria-hidden=\"true\"></i><span class=\"sr-only\">Loading...</span></div></div>";
        }

        data.Results.forEach(function (item) {
            if (data.Year <= 0 || [11, 12, 143, 156].indexOf(item.VariableId) <= -1) {
                html += "<div class=\"row\"><div class=\"col-md-5\"><b>" + item.Variable + ":</b></div><div class=\"col-md-7\">" + item.Value + "</div></div>";
            }
        });

        $("#srchResults").html(html);
    },
    RenderComlaintData: function RenderComlaintData(data) {
        var html = "(" + data.Count + ") Complaint";
        html += data.Count == 1 ? "" : "s";
        if (data.Count > 0) {            
            html = "<a href=\"" + this.AreaizeUrl(data.ViewUrl) + "\">" + html + "</a>";
        }

        $(".cl-cmp").html(html);
    },
    RenderRecallData: function RenderRecallData(data) {
        var html = "(" + data.Count + ") Recall";
        html += data.Count == 1 ? "" : "s";
        if (data.Count > 0) {
            html = "<a href=\"" + this.AreaizeUrl(data.ViewUrl) + "\">" + html + "</a>";
        }
        $(".cl-rcl").html(html);
    },
    AreaizeUrl: function AreaizeUrl(url) {
        var area = $("body").data("area");
        if(area && area.length > 0)
        {
            url = "../../../" + area + url;
        }
        return url;
    },
    GetComplaints: function GetComplaints(c) {
        return this.GetAuxData("C", c);
    },
    GetRecalls: function GetRecalls(c) {
        return this.GetAuxData("R", c);
    },
    GetAuxData: function GetAuxData(tpe, c) {
        var url = cl_vin_search.ApiEndPoint + "//" + tpe + "/y/" + cl_vin_search.VinData.Year + "/mk/" + cl_vin_search.VinData.Make + "/md/" + cl_vin_search.VinData.Model;
        if (c === true) {
            url += "?C";
        }

        $.ajax({
            type: "GET",
            url: url,
            contentType: "application/json",
            success: function success(dat) {
                if (tpe === 'C') {
                    cl_vin_search.RenderComlaintData(dat);
                } else {
                    cl_vin_search.RenderRecallData(dat);
                }
            },
            error: function error(xhr, ajaxOptions, thrownError) {
                alert(xhr.status);
                alert(thrownError);
            }
        });
    },
    VinData: {}
};

$(window).ready(function () {
    cl_vin_search.Init();
});