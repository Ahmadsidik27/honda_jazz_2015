/// TOC KNOCKOUT
var HomeItem = new repairTOCLink(
                {
                    ParentId: -1,
                    ArticleId: -1,
                    TocId: -1,
                    TocName: 'Top',
                    ArticleType: 'root',
                    Title: 'root',
                    ArticleText: ''
                });

var vmTOC = new repairTOCViewModel();

// Data types
function repairTOCLink(data) {
    this.articleId = data.ArticleId;
    this.id = data.TocId;
    this.name = data.TocName;
    this.type = data.ArticleType;
    this.title = data.Title;
    this.parentId = data.ParentId;
    this.articleText = data.ArticleText;
    this.JsOverride = data.JsOverride;

    tocClick = function () {
        var lastNode;
        var addCrumb = false;

        clearReadspeaker();

        if (this.JsOverride.indexOf('showEmissions(') == 0)
            showEmissions();
        else
            navigate(this.articleId, this.id);

        lastNode = vmTOC.lastCrumb();
        if (lastNode != null)
            if (lastNode.parentId != this.parentId)
                addCrumb = true;
            else {
                vmTOC.breadcrumbList.pop();
                addCrumb = true;
            }

        if (addCrumb)
            vmTOC.breadcrumbList.push(this);
    }

    breadcrumbClicked = function () {
        $('#dvWrapper').html('');
        clearReadspeaker();
        if (this.articleId > 0 || this.id > 0)
            navigate(this.articleId, this.id);
        else
            getTOCNodes(this.id);
        updateRepairBreadcrumbs(this);
    }

    navigate = function (articleId, id) {
        loadContent(_lastSearchTerm, articleId, id, false);
        getTOCNodes(id);
        $("#dvProgressOverlay").hide();
    }
}
function clearReadspeaker() {
    try {
        $('#divConditions.rsbtn').remove();
        if (window.rspkr)
            window.rspkr.PlayerAPI.stop();
    } catch (e) {
        console.log(e.toString());
    }
}

function updateRepairBreadcrumbs(selectedNode) {
    var lastCrumb = null;
    var nextCrumb = null;

    nextCrumb = vmTOC.breadcrumbList()[vmTOC.breadcrumbList().length - 1];
    if (nextCrumb == selectedNode)
        return // nothing to do; user clicked last node...

    do {
        lastCrumb = vmTOC.breadcrumbList.pop();
        nextCrumb = vmTOC.breadcrumbList()[vmTOC.breadcrumbList().length - 1];
    } while (lastCrumb != null && nextCrumb != selectedNode)

    if (vmTOC.breadcrumbList().length == 0)
        vmTOC.breadcrumbList.push(HomeItem);
}

function repairTOCViewModel() {
    this.repairLinkList = ko.observableArray([]);
    this.breadcrumbList = ko.observableArray([HomeItem]);

    this.showBreadcrumbs = ko.observable(false);

    this.lastCrumb = function () {
        if (this.breadcrumbList().length > 0)
            return this.breadcrumbList()[this.breadcrumbList().length - 1];
        else
            return null;
    }
}

$(document).ready(function () {
    getTOCNodes(-1);
    location.hash = 'root';
});

function getTOCNodes(parentId) {
    var id = _currentBVID + '|' + parentId;
    callService("GetRepairNodes/" + id, null,
            loadTOCNodes);

    vmTOC.showBreadcrumbs(parentId > 0);
}

function loadTOCNodes(returnData) {
    var links = null;

    if (returnData.HasError) {
        handleError(returnData.ErrorMessage);
    }
    else {
        if (returnData.length > 0) {
            vmTOC.repairLinkList.removeAll();
            links = $.map(returnData, function (item) {
                return new repairTOCLink(item);
            });

            ko.utils.arrayPushAll(vmTOC.repairLinkList, links);
        }
    }
}

function syncTreeToContent(toc_id, article_id) {
    if (toc_id > 0)
        getTOCNodes(toc_id);
    GetBreadcrumbs(article_id, toc_id);
}

function clickTreeNode(toc_id) {
    $(treeIdSelector).jstree("toggle_node", ($('#' + toc_id)));
}

function GetBreadcrumbs(ArticleId, TocId) {
    var id = _currentBVID + '|' + ArticleId + '|' + TocId;

    callService("GetRepairBreadCrumbs/" + id, null,
        function (returnData) {
            var links = null;

            if (returnData.HasError) {
                handleError(returnData.ErrorMessage);
            }
            else {
                if (returnData.length > 0) {
                    vmTOC.breadcrumbList.removeAll();
                    links = $.map(returnData, function (item) {
                        return new repairTOCLink(item);
                    });
                    vmTOC.breadcrumbList.push(HomeItem);
                    ko.utils.arrayPushAll(vmTOC.breadcrumbList, links);
                }
            }
        });
}