var defaultDDLOption = { "Text": " Select ", "Value": -1 };

var vm = new MaintConfigAppViewModel();

/// callback parameters for onSvcCallSuccess
var cbDataUpdateArray;  //The ViewModel Datamember to update with callback data (submodels, cylinders, drives, etc...)
var cbDataCurrentId;    //The ViewModel current Id to update (subModelID, cylinderCount, driveTypeID, etc...)
var cbDDLElementId;     //The element ID of the DDL control to hold the returned data
var cbClickMethod;   // Click event of the current dropdown
var cbDataCurrentText; // The text for the display
var cbEnv; // the environment of the method

// Data types
function MaintFilterItem(data) {
    this.ItemId = ko.observable(data.Value);
    this.ItemText = ko.observable(data.Text);
}

// This is a simple *viewmodel* - JavaScript that defines the data and behavior of your UI
function MaintConfigAppViewModel() {
    ////////////////
    // DataReset levels
    this.drlSubmodel = 7;
    this.drlLiter = 6;
    this.drlFuel = 5;
    this.drlCylinder = 4;
    this.drlDrive = 3;
    this.drlBody = 2;
    this.drlTransmission = 1;
    /////////////////

    this.submodels = ko.observableArray([]);
    this.fuels = ko.observableArray([]);
    this.liters = ko.observableArray([]);
    this.cylinders = ko.observableArray([]);
    this.bodies = ko.observableArray([]);
    this.drives = ko.observableArray([]);
    this.transmissions = ko.observableArray([]);
    this.conditions = ko.observableArray([]);

    this.charts = ko.observableArray([]);

    this.subModelText = ko.observable();
    this.subModelID = ko.observable(-1);
    this.presetSubModelID = 0;
    this.subModelClick = function (item) {
        vm.subModelID(item.ItemId());
        vm.subModelText(item.ItemText());
        if (vm.subModelID() > 0)
            getLiters();
        else {
            vm.subModelText(item.ItemText() + "<span class='caret'/>");
            vm.resetData(vm.drlSubmodel);
        }
    };

    this.literText = ko.observable();
    this.liter = ko.observable(-1);
    this.presetLiter = 0;
    this.literClick = function (item) {
        vm.literText(item.ItemText());
        vm.liter(item.ItemId());
        var ltr = parseInt(vm.liter());
        if (isNaN(ltr) || ltr > 0)
            getFuelTypes();
        else {
            vm.LiterText(item.ItemText() + "<span class='caret'/>");
            vm.resetData(vm.drlFuel);
        }
    };

    this.fuelTypeText = ko.observable();
    this.fuelTypeID = ko.observable(-1);
    this.presetFuelTypeID = 0;
    this.fuelTypeClick = function (item) {
        vm.fuelTypeText(item.ItemText());
        vm.fuelTypeID(item.ItemId());
        if (vm.fuelTypeID() > 0)
            getCylinders();
        else {
            vm.fuelTypeText(item.ItemText() + "<span class='caret'/>");
            vm.resetData(vm.drlCylinder);
        }
    };

    this.cylinderText = ko.observable();
    this.cylinderCount = ko.observable(-1);
    this.presetCylinderCount = 0;
    this.cylinderClick = function (item) {
        vm.cylinderText(item.ItemText());
        vm.cylinderCount(item.ItemId());
        var cyl = parseInt(vm.cylinderCount());
        if (isNaN(cyl) || cyl > 0)
            getDrives();
        else {
            vm.cylinderText(item.ItemText() + "<span class='caret'/>");
            vm.resetData(vm.drlDrive);
        }
    };

    this.driveTypeText = ko.observable();
    this.driveTypeID = ko.observable(-1);
    this.presetDriveTypeID = 0;
    this.driveTypeClick = function (item) {
        vm.driveTypeText(item.ItemText());
        vm.driveTypeID(item.ItemId());
        if (vm.driveTypeID() > 0)
            getBodies();
        else {
            vm.driveTypeText(item.ItemText() + "<span class='caret'/>");
            vm.resetData(vm.drlBody);
        }
    };

    this.bodyTypeText = ko.observable();
    this.bodyTypeID = ko.observable(-1);
    this.presetBodyTypeID = 0;
    this.bodyTypeClick = function (item) {
        vm.bodyTypeText(item.ItemText());
        vm.bodyTypeID(item.ItemId());
        if (vm.bodyTypeID() > 0)
            getTransmissions();
        else {
            vm.bodyTypeText(item.ItemText() + "<span class='caret'/>");
            vm.resetData(vm.drlTransmission);
        }
    };

    this.tranTypeText = ko.observable();
    this.tranTypeId = ko.observable(-1);
    this.presetTranTypeID = 0;
    this.tranTypeClick = function (item) {
        vm.tranTypeText(item.ItemText());
        vm.tranTypeId(item.ItemId());
        if (vm.tranTypeId() > 0)
            getOpConditions();
        else {
            vm.tranTypeText(item.ItemText() + "<span class='caret'/>");
            vm.resetData(0);
        }
    };

    this.conditionText = ko.observable();
    this.conditionId = ko.observable("");
    this.presetConditionID = "";
    this.vehicleConfigId = ko.observable();
    this.selectedNext = false;

    this.resetData = function (resetLevel) {
        if (resetLevel >= this.drlTransmission) {
            vm.transmissions.removeAll();
            vm.tranTypeId(-1);
            vm.tranTypeText("");
        }

        if (resetLevel >= this.drlLiter) {
            vm.liters.removeAll();
            vm.liter(-1);
            vm.literText("");
        }

        if (resetLevel >= this.drlFuel) {
            vm.fuels.removeAll();
            vm.fuelTypeID(-1);
            vm.fuelTypeText("");
        }
        if (resetLevel >= this.drlCylinder) {
            vm.cylinders.removeAll();
            vm.cylinderCount(-1);
            vm.cylinderText("");
        }

        if (resetLevel >= this.drlBody) {
            vm.bodies.removeAll();
            vm.bodyTypeID(-1);
            vm.bodyTypeText("");
        }
        if (resetLevel >= this.drlDrive) {
            vm.drives.removeAll();
            vm.driveTypeID(-1);
            vm.driveTypeText("");
        }

        vm.conditions.removeAll();
        vm.conditionId("");
        vm.conditionText("");

        // hide maintenanace chart
        $('#dvIntervalMileage').hide();
        $('#maintenanceNav').hide();
        $('#maintFullNav').hide();
        $('#maintenanceItems').hide();
    };
}

function getSubModels() {
    vm.resetData(vm.drlSubmodel);
    cbDataCurrentId = -1;

    cbDataUpdateArray = vm.submodels;
    // if coming from full chart list the values are preset.
    if (vm.presetSubModelID > 0) {
        vm.subModelID(vm.presetSubModelID);
        vm.presetSubModelID = 0;
    }

    cbDataCurrentId = vm.subModelID();
    cbDataCurrentText = vm.subModelText;
    cbEnv = "vm";

    cbClickMethod = 'subModelClick';

    callService("GetSubmodels", {
        bvid: _currentBVID
    }, onSvcCallSuccess);
}

function getLiters() {
    vm.resetData(vm.drlLiter);
    cbDataCurrentId = -1;

    cbDataUpdateArray = vm.liters;
    if (vm.presetLiter > 0 || vm.presetLiter.toString().trim() == '-') {
        vm.liter(vm.presetLiter);
        vm.presetLiter = 0;
    }

    cbDataCurrentId = vm.liter();
    cbDataCurrentText = vm.literText;

    cbClickMethod = 'literClick';

    callService("GetLiters", {
        bvid: _currentBVID,
        submodelId: vm.subModelID()
    }, onSvcCallSuccess);
}

function getFuelTypes() {
    vm.resetData(vm.drlFuel);
    cbDataCurrentId = -1;

    cbDataUpdateArray = vm.fuels;
    if (vm.presetFuelTypeID > 0) {
        vm.fuelTypeID(vm.presetFuelTypeID);
        vm.presetFuelTypeID = 0;
    }
    cbDataCurrentId = vm.fuelTypeID();
    cbDataCurrentText = vm.fuelTypeText;

    cbClickMethod = 'fuelTypeClick';

    callService("GetFuelTypes", {
        bvid: _currentBVID,
        submodelId: vm.subModelID(),
        liter: vm.liter()
    }, onSvcCallSuccess);
}

function getCylinders() {
    vm.resetData(vm.drlCylinder);
    cbDataCurrentId = -1;

    cbDataUpdateArray = vm.cylinders;
    if (vm.presetCylinderCount > 0 || vm.presetCylinderCount.toString().trim() == '-') {
        vm.cylinderCount(vm.presetCylinderCount);
        vm.presetCylinderCount = 0;
    }
    cbDataCurrentId = vm.cylinderCount();
    cbDataCurrentText = vm.cylinderText;

    cbClickMethod = 'cylinderClick';

    callService("GetCylinders", {
        bvid: _currentBVID,
        submodelId: vm.subModelID(),
        liter: vm.liter(),
        fuelTypeId: vm.fuelTypeID()
    }, onSvcCallSuccess);
}

function getDrives() {
    vm.resetData(vm.drlDrive);
    cbDataCurrentId = -1;

    if (vm.presetDriveTypeID > 0) {
        vm.driveTypeID(vm.presetDriveTypeID);
        vm.presetDriveTypeID = 0;
    }

    cbDataUpdateArray = vm.drives;
    cbDataCurrentId = vm.driveTypeID();
    cbDataCurrentText = vm.driveTypeText;

    cbClickMethod = 'driveTypeClick';

    callService("GetDrives", {
        bvid: _currentBVID,
        submodelId: vm.subModelID(),
        liter: vm.liter(),
        fuelTypeId: vm.fuelTypeID(),
        cylinders: vm.cylinderCount()
    }, onSvcCallSuccess);
}

function getBodies() {
    vm.resetData(vm.drlBody);
    cbDataCurrentId = -1;

    if (vm.presetBodyTypeID > 0) {
        vm.bodyTypeID(vm.presetBodyTypeID);
        vm.presetBodyTypeID = 0;
    }

    cbDataUpdateArray = vm.bodies;
    cbDataCurrentId = vm.bodyTypeID();
    cbDataCurrentText = vm.bodyTypeText;

    cbClickMethod = 'bodyTypeClick';

    callService("GetBodies", {
        bvid: _currentBVID,
        submodelId: vm.subModelID(),
        liter: vm.liter(),
        fuelTypeId: vm.fuelTypeID(),
        cylinders: vm.cylinderCount(),
        driveTypeId: vm.driveTypeID()
    }, onSvcCallSuccess);
}

function getTransmissions() {
    vm.resetData(vm.drlTransmission);
    cbDataCurrentId = -1;

    if (vm.presetTranTypeID > 0) {
        vm.tranTypeId(vm.presetTranTypeID);
        vm.presetTranTypeID = 0;
    }

    cbDataUpdateArray = vm.transmissions;
    cbDataCurrentId = vm.tranTypeId();
    cbDataCurrentText = vm.tranTypeText;

    cbClickMethod = 'tranTypeClick';

    callService("GetTransmissions", {
        bvid: _currentBVID,
        submodelId: vm.subModelID(),
        liter: vm.liter(),
        fuelTypeId: vm.fuelTypeID(),
        cylinders: vm.cylinderCount(),
        driveTypeId: vm.driveTypeID()
    }, onSvcCallSuccess);
}

function getOpConditions() {
    vm.resetData(0);
    cbDataCurrentId = "";

    if (vm.presetConditionID.indexOf(":") != -1) {
        vm.conditionId(vm.presetConditionID);
        vm.presetConditionID = "";
    }

    cbDataUpdateArray = vm.conditions;
    cbDataCurrentId = vm.conditionId();
    cbDataCurrentText = vm.conditionText;

    cbClickMethod = 'conditionClick';

    callService("GetOpConditions", {
        bvid: _currentBVID,
        submodelId: vm.subModelID(),
        liter: vm.liter(),
        fuelTypeId: vm.fuelTypeID(),
        cylinders: vm.cylinderCount(),
        driveTypeId: vm.driveTypeID(),
        bodyTypeId: vm.bodyTypeID(),
        transmissionTypeId: vm.tranTypeId()
    }, onSvcCallSuccess);
}

function loadCharts(returnData, textStatus, xhr) {
    vm.charts.removeAll();

    if (returnData.HasError) {
        handleError(returnData.ErrorMessage);
    }
    else {
        var array = [];
        $.map(returnData.Data, function (item) {
            array.push(new MaintFilterItem(item));
        });

        ko.utils.arrayPushAll(vm.charts, array);
    }
}

function getCharts(vehCfgId) {
    callService("GetCharts", {
        vehicleConfigId: vehCfgId
    }, loadCharts);
}

function onSvcCallSuccess(returnData, textStatus, xhr) {
    cbDataUpdateArray.push(new MaintFilterItem(defaultDDLOption));

    if (returnData.HasError) {
        handleError(returnData.ErrorMessage);
    }
    else {
        var array = [];

        $.map(returnData.Data, function (item) {
            array.push(new MaintFilterItem(item));
            if (item.Selected) {
                cbDataCurrentId = item.Value;
            }
        });

        ko.utils.arrayPushAll(cbDataUpdateArray, array);
        if (array.length == 1) {
            cbDataCurrentId = array[0].ItemId();
        }

        var idx = -1;
        if (cbDataCurrentId != -1 && cbDataCurrentId.toString().length > 0) {
            for (var i = 0; i < cbDataUpdateArray().length; i++) {
                if (cbDataUpdateArray()[i].ItemId() == cbDataCurrentId)
                    idx = i;
            }
            if (idx != -1) {
                if (cbDataUpdateArray() === vm.conditions())
                    window[cbClickMethod](cbDataUpdateArray()[idx]);
                else
                    vm[cbClickMethod](cbDataUpdateArray()[idx]); // Fire change event for next selection...
            }
        } else cbDataCurrentText(cbDataUpdateArray()[0].ItemText() + ' <span class="caret"></span>');

        // only the default -Select is in the array. Throw up a message to the user.
        if (cbDataUpdateArray().length == 1) {
            $('#dvUserMsg').html('No operating conditions were found for this sub model configuration.');
            $('#dvUserMsg').css('display', 'block');
            $('#dvUserMsg').show();
        }
        else {
            $('#dvUserMsg').hide();
        }
    }
}

function printWindow() {
    try {
        window.print();
    } catch (e) {
        alert(e);
    }
}

$(document).ready(function () {
    // Activates knockout.js
    if (vm && $(vm).length) {
        ko.applyBindings(vm);
    }
});