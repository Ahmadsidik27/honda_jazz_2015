var vm = new AssetsAppViewModel();

function BulletinItem(data) {
    this.AssetId = data.AssetId;
    this.Title = ko.observable(data.BulletinTitle.length > 70 ? data.BulletinTitle.substring(0, 70) + '...' : data.BulletinTitle);
    this.SourceType = ko.observable(data.IsNHTSA ? "" : "OE");
    this.TSB = ko.observable(data.OEMNumber.replace("TSB ", ""));
    this.IssueDate = ko.observable(data.DateIssued.length == 0 ? "(N/A)" : data.DateIssued);
    this.Type = ko.observable(data.BulletinTypeDelimited);
}

function AssetsAppViewModel() {
    var self = this;
    /// dropdown lists
    self.systems = ko.observableArray([]);
    self.symptoms = ko.observableArray([]);
    self.dtcs = ko.observableArray([]);

    /// values selected for filter
    self.selectedSystem = ko.observable("");
    self.selectedSymptom = ko.observable("");
    self.selectedDTC = ko.observable("");
    self.selectedKeyword = ko.observable("");
    self.selectedTSB = ko.observable("");
    self.selectedRecallsOnly = ko.observable(false);
    self.selectedType = ko.observable("");

    /// bulletin Lists
    self.bulletinList = ko.observableArray([]);
    self.bulletinCount = ko.observable();

    /// used for number of records displayed and the "more" button
    self.totalDisplayed = 0;
    self.fetchCount = 10;
    self.newSearch = true;

    /// readspeaker
    self.readSpeakerIsOn = ko.observable(false);
    self.init = function (options) {
        // Systems
        var systemData;
        systemData = $.map(options.systems, function (item) {
            return new SystemItem(item);
        });
        vm.selectedSystem("ALL Systems");
        ko.utils.arrayPushAll(vm.systems, systemData);
        // Symptoms
        var symptomData;
        symptomData = $.map(options.symptoms, function (item) {
            return new SymptomItem(item);
        });
        vm.selectedSymptom("ALL Symptoms");
        ko.utils.arrayPushAll(vm.symptoms, symptomData);
        // DTCs
        var dtcData;
        dtcData = $.map(options.dtcs, function (item) {
            return new DTCItem(item);
        });
        vm.selectedDTC("ALL Trouble Codes");
        ko.utils.arrayPushAll(vm.dtcs, dtcData);
    };

    function SystemItem(data) {
        this.SystemId = ko.observable(data.Value);
        this.SystemText = ko.observable(data.Text);
        this.SelectSystem = function () {
            vm.selectedSystem(this.SystemId());
            prepareFilter("System");
        };

        this.keyUp = function (data, event) {
            if ((event.which === 13) || (event.which === 32)) {  //ENTER, SPACE
                this.SelectSystem();
                return true;
            }
        }
    }

    function SymptomItem(data) {
        this.SymptomId = ko.observable(data.Value);
        this.SymptomText = ko.observable(data.Text);
        this.SelectSymptom = function () {
            vm.selectedSymptom(this.SymptomId());
            prepareFilter("Symptom");
        };

        this.keyUp = function (data, event) {
            if ((event.which === 13) || (event.which === 32)) {  //ENTER, SPACE
                this.SelectSymptom();
                return true;
            }
        }
    }
    function DTCItem(data) {
        this.DTCId = ko.observable(data.Value);
        this.DTCText = ko.observable(data.Text);
        this.SelectDTC = function () {
            vm.selectedDTC(this.DTCId());
            prepareFilter("DTC");
        };

        this.keyUp = function (data, event) {
            if ((event.which === 13) || (event.which === 32)) {  //ENTER, SPACE
                this.DTCItem();
                return true;
            }
        }
    }
}

function getBulletinList() {
    callService("GetBulletinList", {
        bvid: _currentBVID,
        symptom: vm.selectedSymptom(),
        system: vm.selectedSystem(),
        dtc: vm.selectedDTC(),
        oemnumber: vm.selectedTSB(),
        keyword: vm.selectedKeyword(),
        type: vm.selectedRecallsOnly() ? "RECALL" : null,
        filterNHTSA: false,
        filterOE: false,
        start: vm.totalDisplayed,
        returnCount: vm.fetchCount
    }, loadBulletinList);
    $('.dropdown.open .dropdown-toggle').dropdown('toggle');
};

function loadBulletinList(returnData) {
    if (vm.newSearch) {
        vm.bulletinList.removeAll();
    }

    if (returnData.HasError) {
        handleError(returnData.ErrorMessage);
    } else {
        vm.readSpeakerIsOn(returnData.Data.ReadSpeakerIsOn);
        for (var i = 0; i < returnData.Data.Bulletins.length; i++) {
            if (returnData.Data.Bulletins[i].BulletinTypeDelimited) {
                var commaDelimited = returnData.Data.Bulletins[i].BulletinTypeDelimited.replace(new RegExp(',', 'g'), ', ');
                returnData.Data.Bulletins[i].BulletinTypeDelimited = commaDelimited;
            }
        }

        var array = [];
        $.map(returnData.Data.Bulletins, function (item) {
            array.push(new BulletinItem(item));
        });
        ko.utils.arrayPushAll(vm.bulletinList, array);
        vm.bulletinCount(returnData.Data.BulletinCount);
        if (vm.bulletinList().length == vm.bulletinCount())
            $('#dvMoreButton').hide();
        else
            $('#dvMoreButton').show();
    }
}

$(document).ready(function () {
    //TODO: 2015-Design move this function to it's own file.
    // should be in it's own file knockout.CustomBindings.js
    ko.bindingHandlers.stripe = {
        update: function (element, valueAccessor) {
            var options = ko.utils.unwrapObservable(valueAccessor());
            var watch = ko.utils.unwrapObservable(options.watch); //creates the dependency
            //update odd rows
            $(element).children(":nth-child(odd)").addClass(options.odd).removeClass(options.even);
            //update even rows
            $(element).children(":nth-child(even)").addClass(options.even).removeClass(options.odd);
        }
    };

    // Activates knockout.js
    if (vm && $(vm).length)
        ko.applyBindings(vm);
    getBulletinList();
});