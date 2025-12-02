var autoCompleteYears = []; // Array to store values for the Select Year autocomplete list.
var autoCompleteMakes = [];  //  '''' makes
var autoCompleteModels = [];  //  '''' models
var defaultYear = new YearItem({ Text: "", Value: -1 });
var defaultMake = new MakeItem({ Text: "", Value: -1 });
var defaultModel = new ModelItem({ Text: "", Value: -1 });
var vsIsInitialized = false;
var defaultDDLOption = { "Text": "(Select)", "Value": -1 };

var vm_vselect = new VSelAppViewModel(cuid);

// Data types
function YearItem(data) {
    this.YearId = ko.observable(data.Value);
    this.YearText = ko.observable(data.Text);

    this.selectYear = function YearSelection() {
        vm_vselect.currentMake(defaultMake);
        vm_vselect.currentModel(defaultModel);
        vm_vselect.makes.removeAll();
        vm_vselect.models.removeAll();
        vm_vselect.currentYear(this);

        if (vm_vselect.currentYear().YearId() > 0) {
            if (vm_vselect.purchasedMakes.length == 0) {
                getMakes();
            }
            else {
                var fakeData = { HasError: false, Data: vm_vselect.purchasedMakes };
                onGetMakesCallSuccess(fakeData, null, null);
            }
        }

        $('#selYear').val(this.YearText());
    }
}

function MakeItem(data) {
    this.MakeId = ko.observable(data.Value);
    this.MakeText = ko.observable(data.Text);

    this.selectMake = function MakeSelection() {
        vm_vselect.currentModel(defaultModel);
        vm_vselect.currentMake(this);
        vm_vselect.models.removeAll();

        if (vm_vselect.currentMake().MakeId() > 0) {
            if (vm_vselect.purchasedModels.length == 0) {
                getModels();
            }
            else {
                var fakeData = { HasError: false, Data: vm_vselect.purchasedModels };
                onGetModelsCallSuccess(fakeData, null, null);
            }
        }

        $('#selMake').val(this.MakeText());
    }
}

function ModelItem(data) {
    this.ModelId = ko.observable(data.Value);
    this.ModelText = ko.observable(data.Text);

    this.selectModel = function ModelSelection() {
        if (this.ModelId() > 0) {
            vm_vselect.currentModel(this);
            $('#btnVehicleSelect').removeClass('disabled');
            $('#btnVehicleSelect').removeAttr('disabled');
            $('#selModel').val(this.ModelText());
        }
    }
}

function RecentVehicleItem(data) {
    this.bvid = data.BaseVehicleId;
    this.displayName = data.VehicleDisplayName;

    this.selectRecent = function SelectRecentVehicle() {
        vehicleSelected(this.bvid);
    }
}

function VSelAppViewModel(cuid) {
    this.years = ko.observableArray([]);
    this.makes = ko.observableArray([]);
    this.models = ko.observableArray([]);
    this.recentVehicles = ko.observableArray([]);
    this.currentYear = ko.observable();
    this.currentMake = ko.observable();
    this.currentModel = ko.observable();
    this.recentVehiclesMsg = ko.observable("None.");

    //CarCare Purchased Vehicles Info...
    this.purchasedYears = [];
    this.purchasedMakes = [];
    this.purchasedModels = [];
    this.cuid = cuid;

    this.resetSelector = function resetSelector() {
        this.makes.removeAll();
        this.models.removeAll();

        this.currentYear(defaultYear);
        this.currentMake(defaultMake);
        this.currentModel(defaultModel);
        $('#selYear').val('');
        $('#selMake').val('');
        $('#selModel').val('');
        $('#btnVehicleSelect').addClass('disabled');
        $('#btnVehicleSelect').attr('disabled', 'disabled')
    }

    this.setCurrentYear = function setCurrentYear(YearText) {
        this.currentYear(defaultYear);

        for (var i = 0; i < this.years().length; i++) {
            if (this.years()[i].YearText() == YearText) {
                this.currentYear(this.years()[i]);
                break;
            }
        }
    }

    this.setCurrentMake = function setCurrentMake(MakeText) {
        this.currentMake(defaultMake);

        for (var i = 0; i < this.makes().length; i++) {
            if (this.makes()[i].MakeText().toUpperCase() == MakeText.toUpperCase()) {
                this.currentMake(this.makes()[i]);
                break;
            }
        }
    }

    this.setCurrentModel = function setCurrentModel(ModelText) {
        this.currentModel(defaultModel);

        for (var i = 0; i < this.models().length; i++) {
            if (this.models()[i].ModelText().toUpperCase() == ModelText.toUpperCase()) {
                this.currentModel(this.models()[i]);
                $('#btnVehicleSelect').removeClass('disabled');
                $('#btnVehicleSelect').removeAttr('disabled');
                break;
            }
        }
    }
}

function vehicleSelected(bvid) {
    callService('VehicleSelected', { bvid: bvid, yearId: vm_vselect.currentYear().YearId(), makeId: vm_vselect.currentMake().MakeId(), modelId: vm_vselect.currentModel().ModelId() },
        function (data) {
            if (data.HasError) {
                handleError(data.ErrorMessage);
            } else {
                _currentBVID = data.Data.id;
                try {
                    onVehicleSelection();
                } catch (e) {
                    handleError('exception trying to call "onVehicleSelection" function. \n MESSAGE: ' + e.Description);
                }
            }
        });
}

function getRecentVehicles() {
    $("#spnWait").show();
    callService("GetRecentVehicles", {}, onGetRecentVehiclesCallSuccess);
}

function getYears() {
    vm_vselect.resetSelector();

    if (vm_vselect.cuid > 0) {
        callService("GetUserYearList", { userId: vm_vselect.cuid, subscriptionId: null, subType: 2 }, onGetYearsCallSuccess);
    }
    else {
        callService("GetYearList", {}, onGetYearsCallSuccess);
    }
}

function getMakes() {
    vm_vselect.makes.removeAll();
    vm_vselect.models.removeAll();
    $('#btnVehicleSelect').addClass('disabled');

    if (vm_vselect.cuid > 0) {
        callService("GetUserMakeListByYear", { userId: vm_vselect.cuid, yearId: vm_vselect.currentYear().YearId(), subscriptionId: null, subType: 2 }, onGetMakesCallSuccess);
    }
    else {
        callService("GetMakeListByYear", { YearId: vm_vselect.currentYear().YearId() }, onGetMakesCallSuccess);
    }
}

function getModels() {
    vm_vselect.models.removeAll();
    $('#btnVehicleSelect').addClass('disabled');

    if (vm_vselect.cuid > 0) {
        callService("GetUserModelListByYearAndMake", { userId: vm_vselect.cuid, YearId: vm_vselect.currentYear().YearId(), MakeId: vm_vselect.currentMake().MakeId(), subscriptionId: null, subType: 2 }, onGetModelsCallSuccess);
    }
    else {
        callService("GetModelListByYearAndMake", { YearId: vm_vselect.currentYear().YearId(), MakeId: vm_vselect.currentMake().MakeId() }, onGetModelsCallSuccess);
    }
}

function onGetRecentVehiclesCallSuccess(returnData, textStatus, xhr) {
    if (returnData.HasError) {
        handleError(returnData.ErrorMessage);
    }
    else {
        var bvData;

        bvData = $.map(returnData.Data, function (item) {
            return new RecentVehicleItem(item);
        });
        if (bvData.length > 0) {
            vm_vselect.recentVehiclesMsg('');
        }
        ko.utils.arrayPushAll(vm_vselect.recentVehicles, bvData);
    }

    $("#spnWait").hide();
}

function onGetYearsCallSuccess(returnData, textStatus, xhr) {
    // vm_vselect.years.push(new YearItem(defaultDDLOption));

    if (returnData.HasError) {
        handleError(returnData.ErrorMessage);
    }
    else {
        var yearData;

        yearData = $.map(returnData.Data, function (item) {
            return new YearItem(item);
        });

        /// Populate the Years autocomplete list
        for (var i = 0; i < yearData.length; i++) {
            var arr = [yearData[i].YearText(), yearData[i].YearId()];
            autoCompleteYears.push(yearData[i]);
        }

        ko.utils.arrayPushAll(vm_vselect.years, yearData);
    }

    if (vm_vselect.currentYear().YearId() > 0) {
        $('#ddlYear').val(vm_vselect.currentYear().YearId());
        getMakes();
    }
    else {
        vm_vselect.makes.removeAll();
        vm_vselect.models.removeAll();
    }
}

function onGetMakesCallSuccess(returnData, textStatus, xhr) {
    var makesData;

    if (returnData.HasError) {
        handleError(returnData.ErrorMessage);
    }
    else {
        makesData = $.map(returnData.Data, function (item) {
            return new MakeItem(item);
        });

        /// Populate the Makes autocomplete list
        for (var i = 0; i < makesData.length; i++) {
            autoCompleteMakes.push(makesData[i].MakeText());
        }

        // Initialize the Select Makes autocomplete widget
        $("#selMake").autocomplete({
            source: autoCompleteMakes
        });

        ko.utils.arrayPushAll(vm_vselect.makes, makesData);

        if (vm_vselect.currentMake().MakeId() > 0) {
            $('#ddlMake').val(vm_vselect.currentMake().MakeId());
            getModels();
        }
        else {
            $('#ddlMake').val(defaultMake.MakeId);
        }

        if (vsIsInitialized)
            document.getElementById('dvVehicleSelector').scrollIntoView(true);
    }
}

function onGetModelsCallSuccess(returnData, textStatus, xhr) {
    var modelData;

    if (returnData.HasError) {
        handleError(returnData.ErrorMessage);
    }
    else {
        modelData = $.map(returnData.Data, function (item) {
            return new ModelItem(item);
        });

	modelData.sort(compareModels);
        /// Populate the Models autocomplete list
        for (var i = 0; i < modelData.length; i++) {
            autoCompleteModels.push(modelData[i].ModelText());
        }

        // Initialize the Select Models autocomplete widget
        $("#selModel").autocomplete({
            source: autoCompleteModels
        });

        ko.utils.arrayPushAll(vm_vselect.models, modelData);

        if (vm_vselect.currentModel().ModelId() > 0) {
            $('#ddlModel').val(vm_vselect.currentModel().ModelId());
        }
        else {
            $('#ddlModel').val(defaultModel);
        }

        if (vsIsInitialized)
            document.getElementById('dvVehicleSelector').scrollIntoView(true);
    }
}
function compareModels(a, b) {
  // Use toUpperCase() to ignore character casing
  const modelA = a.ModelText().toUpperCase();
  const modelB = b.ModelText().toUpperCase();
  let comparison = 0;
  if (modelA > modelB) {
    comparison = 1;
  } else if (modelA < modelB) {
    comparison = -1;
  }
  return comparison;
}

var AutoLoadYears = true;

$(document).ready(function () {
    if (AutoLoadYears) {
        getYears();
    }
    else {
        var fakeData = { HasError: false, Data: vm_vselect.purchasedYears };
        vm_vselect.resetSelector();
        onGetYearsCallSuccess(fakeData, null, null);
    }

    // Activates knockout.js
    if ($('#dvVehicleSelector').length && !$("#dvVehicleSelector").data("loaded")) {
        $("#dvVehicleSelector").data("loaded", true);
        ko.applyBindings(vm_vselect, $("#dvVehicleSelector")[0]);        
    }
    if ($('#dvRecentVehicles').length && !$("#dvRecentVehicles").data("loaded")) {
        $("#dvRecentVehicles").data("loaded", true);
        ko.applyBindings(vm_vselect, $("#dvRecentVehicles")[0]);
    }

    // Initialize the Select Year autocomplete widget
    $("#selYear").autocomplete({
        source: autoCompleteYears
    });

    $("#selModel").keydown(function (event) {
        if (event.which == 13) {
            if (vm_vselect.currentYear().YearId() > 0 && vm_vselect.currentMake().MakeId() > 0 && vm_vselect.currentModel().ModelId() > 0) {
                vehicleSelected();
            }
        }
    })
});