var _lastSearchTerm = '';
var _contentHistory = new Array();

/// SEARCH DISPLAY KNOCKOUT
var vm = new SearchResultsViewModel();

// Data types
function SearchResultLink(data) {
    this.ArticleId = ko.observable(data.ArticleId);
    this.TocId = ko.observable(data.TocId);
    this.HTML = ko.observable(data.HTML);
    this.Id = ko.observable(data.Id);
    this.Type = ko.observable(data.Type);
    this.Title = ko.observable(data.Title);
    this.cssClass = ko.observable('list-group-item');

    loadSearchContent = function loadSearchContent() {
        if (this.cssClass().indexOf('disabled') > 0) return;

        loadContent(_lastSearchTerm, this.ArticleId(), this.TocId(), false);
        GetBreadcrumbs(this.ArticleId(), this.TocId());
        if (vm.LastItemClicked != null) vm.LastItemClicked.cssClass('list-group-item');
        this.cssClass('list-group-item disabled');
        vm.LastItemClicked = this;
        $("#dvProgressOverlay").hide();
    };
}

function SearchResultsViewModel() {
    var collapseSettings = [true, true, true, true, true, true];
    this.LastItemClicked = null;

    this.glyphClass = [ko.observable('far fa-caret-square-down'), ko.observable('far fa-caret-square-down'), ko.observable('far fa-caret-square-down'), ko.observable('far fa-caret-square-down'), ko.observable('far fa-caret-square-up'), ko.observable('far fa-caret-square-down')];

    this.sectionLinks = ko.observableArray([]);
    this.imageLinks = ko.observableArray([]);
    this.textLinks = ko.observableArray([]);
    this.animvidLinks = ko.observableArray([]);
    this.wiringLinks = ko.observableArray([]);

    this.clear = function () {
        this.sectionLinks.removeAll();
        this.imageLinks.removeAll();
        this.textLinks.removeAll();
        this.animvidLinks.removeAll();
        this.wiringLinks.removeAll();
        this.LastItemClicked = null;
    };

    this.toggleCollapseAll = function () {
        this.toggleCollapse(0);
    };

    this.toggleCollapseSectionLinks = function () {
        this.toggleCollapse(1);
    };

    this.toggleCollapseImageLinks = function () {
        this.toggleCollapse(2);
    };

    this.toggleCollapseTextLinks = function () {
        this.toggleCollapse(3);
    };

    this.toggleCollapseAnimLinks = function () {
        this.toggleCollapse(4);
    };

    this.toggleCollapseWiringLinks = function () {
        this.toggleCollapse(5);
    };

    this.toggleCollapse = function (idx) {
        var bIsCollapsed = collapseSettings[idx];

        if (bIsCollapsed) this.glyphClass[idx]('far fa-caret-square-right'); else this.glyphClass[idx]('far fa-caret-square-down');

        bIsCollapsed = !bIsCollapsed;

        collapseSettings[idx] = bIsCollapsed;
    };
}

function showEmissions() {}

//function DisplayContent(data) {
//    $('#dvWrapper').html(data);
//    document.getElementById('dvWrapper').scrollIntoView(true);
//}

//function loadContent(searchTerm, article_id, toc_id, syncTree) {
//    $("#dvProgressOverlay").show();

//    var bookmarkBtn = $(".btn-bookmark-link");
//    bookmarkBtn.show();
//    var lnk = window.location.href.replace(window.location.hash, "");
//    var flink = lnk + ('?a=' + article_id + '&t=' + toc_id);
//    $("#cl-bookmark-lnk").attr("href", flink);
//    $("#cl-bookmark-lnk").text(lnk);

//    ///////////////////////////////////////
//    // MOVED TO: Library\global-defs.js
//    //
//    //var clfb = cl_feedback || {};
//    if (typeof clfb != "undefined") {
//        clfb.Bvid = _currentBVID;
//        clfb.ArticleId = article_id;
//        clfb.TocId = toc_id;
//    }

//    var id = _currentBVID + '|' + searchTerm + '|' + article_id + '|' + toc_id;

//    callService("GetArticleContent/" + id, null, DisplayContent);
//    $("#dvProgressOverlay").show();

//    if (syncTree) syncTreeToContent(toc_id, article_id);

//    if (!_inRespondToUrl) {
//        _locationHashVal = toc_id + '|' + article_id;
//        _historyIdx++;
//        _contentHistory[_historyIdx] = _locationHashVal;
//        location.hash = _locationHashVal;
//    }

//    /// =====================================
//    //  Process current 'navigation' for proper back page handling
//    _isForwardNav = true;
//    if (!_inRespondToUrl) $.hash.go(_locationHashVal);
//    _inRespondToUrl = false;

//    if ($.browser && $.browser.msie && document.documentMode < 10 || navigator.userAgent.toLowerCase().indexOf('safari') > -1 && navigator.userAgent.toLowerCase().indexOf('chrome') == -1) {
//        setTimeout("_isForwardNav = false;", 75);
//    } else _isForwardNav = false;

//    if (typeof cl_feedback != "undefined") {
//        var cl_fb_ctrl = cl_feedback || {};
//        if (article_id > 0) {
//            var cl_fb_ctrl = cl_feedback || {};
//            if (cl_fb_ctrl.Initiated) {
//                cl_fb_ctrl.ShowFeedback();
//                cl_fb_ctrl.ShowRating();
//            }
//        } else {
//            try {
//                cl_fb_ctrl.HideFeedback();
//                cl_fb_ctrl.HideRating();
//            } catch (e) { }
//        }
//    }
//}

function DiagnosticsSelected(strIndicatorOrMonitor, strIMType) {
    _locationHashVal = strIndicatorOrMonitor + '|' + strIMType;

    if (strIndicatorOrMonitor === 'Monitor') {
        window.open(_repairURL + '/DisplayMonitor?Id=' + _currentBVID + '&Type=' + strIMType);
    } else if (strIndicatorOrMonitor === 'Indicator') {
        window.open(_repairURL + '/DisplayIndicator?Id=' + _currentBVID + '&Type=' + strIMType);
    } else alert('Unknown strIndicatorOrMonitor value passed to DiagnosticsSelected!');
}

function handleSearch() {
    searchContent($('#txtSearch').val());
}

function doSearchKeyDown(e) {
    var keycode;
    if (window.event)
        keycode = window.event.keyCode;
    else if (e)
        keycode = e.which;

    if (keycode == 13) {
        if (window.event)
            window.event.preventDefault();
        else if (e)
            e.preventDefault();
        handleSearch();
    }
}

function searchContent(searchTerm) {
    if ((searchTerm.length > 0) && (searchTerm.trim() != '"') && (searchTerm.trim() != 'Enter terms')) {
        if (dataLayer['searchTerm']) {
            if (dataLayer['searchTerm'] != searchTerm) {
                dataLayer['searchTerm'] = searchTerm;
                gtag('event', 'RepairSearch', { 'searchTerm': searchTerm });
            }
        }
        else {
            dataLayer.push({ 'searchTerm': searchTerm });
            gtag('event', 'RepairSearch', { 'searchTerm': searchTerm });
        }

        var id = _currentBVID + '|' + Base64.encode(searchTerm);
        _lastSearchTerm = searchTerm;
        vm.clear();
        $('#dvWrapper').html('');
        callService(
            'SearchContent/' + id, null,
            DisplaySearchResults);
    }
    else
        alert('Please enter a valid search term first.');
}

function DisplaySearchResults(data) {
    if (data.length > 0) {
        var i;
        for (i = 0; i < data.length; i++) {
            var lnk = new SearchResultLink(data[i]);

            switch (lnk.Type()) {
                case 1:
                    vm.sectionLinks.push(lnk);
                    break;
                case 2:
                    vm.wiringLinks.push(lnk);
                    break;
                case 3:
                    vm.imageLinks.push(lnk);
                    break;
                case 4:
                    vm.textLinks.push(lnk);
                    break;
                case 5:
                    vm.animvidLinks.push(lnk);
                    break;
            }
        }
        $('#dvSectAnimList').click();
        $('#dvSectTextList').click();
        $('#dvSectImageList').click();
        $('#dvSectWireList').click();
        $('#dvSectTitleList').click();
        $('#dvNoResults').hide();
    } else {
        $('#dvNoResults').show();
    }

    $('#dvSrchRsltWrapper').show();
    $('.search-results-heading').show();
}

function LoadLinkedArticle(searchTerm, tocId, target) {
    if (target != '') if ($('a[name="' + target + '"]').length > 0) {
        if ($('a[name="' + target + '"]').parents().is("td")) {
            $("body, html").animate({
                scrollTop: $('a[name="' + target + '"]').parents("td").offset().top
            }, 200);
        } else {
            location.href = "#" + target;
        }

        return;
    }

    var id = _currentBVID + '|' + tocId;
    callService("GetRepairTocArticleId/" + id, null, function (data) {
        loadContent(searchTerm, data, tocId, true);
        $("#dvProgressOverlay").hide();
    });
}

//Open an image (or pdf) in a new window
function EnlargeImage(imageURI) {
    OpenToolbarWin(imageURI, "imageWin");
}

//Simple function for popping a modeless new window, with a toolbar too
function OpenToolbarWin(addr, winName) {
    try {
        window.open(addr, winName, 'top=25, left=25, height=400, width=780, toolbar=no, location=yes, scrollbars=yes, resizable=yes, status=no, menubar=yes');
    } catch (ex) {
        alert("An error occurred in repair.js: Method name: OpenWin(). window.open failed. Exception was: " + ex);
    }
}

function missingImage(imageName, imageSource, applicationRoot) {
    var theDivId = 'X' + imageName;

    if (window.event != null) // only true if IE
    {
        var root = applicationRoot.replace(/\/$/, '');

        window.event.srcElement.src = root + "/SiteContent/Images/missing_image.gif";

        var div = document.getElementById(theDivId);
        if (div !== "undefined") {
            div.innerHTML = "<font size='2'><b>We apologize but we are currently missing this image.</b><br>" + "Please <a href='mailto:ChiltonAutomation@cengage.com?Subject=Chilton%20Missing%20Image&Body=" + "Missing%20Image:%20" + imageSource + "'>send a message</a> to notify us of this error.</font>" + "<br>&nbsp;";
        }
    }
}

function OpenPopWin(URL, Height, Width) {
    window.open(URL);
}

//$(document).ready(function () {
//    if (!document.location.href.includes("Index2")) {
//        Hash.init(hashHandler); //Set up hash handler for back button through ajax data..
//    }
//});

//var _isForwardNav = false;
//var _navCount = 0;
//var _inRespondToUrl = false;
//var _historyIdx = -1;
//var _pageLoaded = false;

//function hashHandler(newHash, initial) {
//    try {
//        if (newHash.indexOf('|') > 0) {
//            if (_inRespondToUrl) return; //prevent recursive calls
//            else if (!_isForwardNav) {
//                if (_historyIdx > 0) {
//                    _historyIdx--;
//                    var historyVals = _contentHistory[_historyIdx].split('|');
//                    var toc_id = historyVals[0];
//                    var article_id = historyVals[1];
//                    _inRespondToUrl = true;
//                    if (toc_id === 'Monitor' || toc_id === 'Indicator') DiagnosticsSelected(toc_id, article_id); else {
//                        loadContent(_lastSearchTerm, article_id, toc_id, true);
//                    }
//                    vmTOC.breadcrumbList.pop();
//                    $("#dvProgressOverlay").hide();
//                } else if (_pageLoaded) {
//                    _isForwardNav = true;
//                    window.history.go(-_navCount);
//                }
//            } else {
//                _navCount++;
//            }
//        } else if (newHash == 'root') {
//            _navCount++;
//            getTOCNodes(-1);
//            DisplayContent('');
//            updateRepairBreadcrumbs(HomeItem);
//        } else _pageLoaded = true;
//    } catch (e) { }
//}