/*
 * Admin – trainers: list + add/edit/delete with modals.
 */
const AdminTrainersController = {
    trainers: [],

    init: function () {
        AdminTrainersController.load();

        $("#add-trainer-button").off("click").on("click", function () {
            Validation.reset("#trainer-form");
            $("#trainer-modal-title").text("Add Trainer");
            Utils.showModal("#trainer-modal");
        });
        Validation.attach("#trainer-form", Validation.RULES.trainer, AdminTrainersController.save);
        $("#confirm-delete-trainer").off("click").on("click", AdminTrainersController.remove);

        $("#trainers-table").off("click")
            .on("click", ".btn-edit", function () { AdminTrainersController.openEditModal($(this).data("id")); })
            .on("click", ".btn-delete", function () { AdminTrainersController.openDeleteModal($(this).data("id")); });
    },

    load: function () {
        TrainerService.getAll(function (trainers) {
            AdminTrainersController.trainers = trainers;
            AdminTrainersController.render(trainers);
        });
    },

    render: function (trainers) {
        if (trainers.length === 0) {
            $("#trainers-table").html(Utils.emptyRow(4, "No trainers yet."));
            return;
        }
        $("#trainers-table").html(trainers.map(trainer => `
            <tr>
                <td>${Utils.escape(trainer.id)}</td>
                <td><strong>${Utils.escape(trainer.first_name + " " + trainer.last_name)}</strong></td>
                <td>${Utils.escape(trainer.specialty || "–")}</td>
                <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-primary btn-edit" data-id="${Utils.escape(trainer.id)}" title="Edit"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-sm btn-danger btn-delete" data-id="${Utils.escape(trainer.id)}" title="Delete"><i class="bi bi-trash"></i></button>
                </td>
            </tr>`).join(""));
    },

    openEditModal: function (id) {
        const trainer = AdminTrainersController.trainers.find(t => t.id === id);
        Validation.reset("#trainer-form");
        Utils.fillForm("#trainer-form", {
            id: trainer.id, first_name: trainer.first_name, last_name: trainer.last_name, specialty: trainer.specialty
        });
        $("#trainer-modal-title").text("Edit Trainer");
        Utils.showModal("#trainer-modal");
    },

    save: function (trainer) {
        const done = function () {
            Utils.unblock();
            Utils.hideModal("#trainer-modal");
            Utils.toast("Trainer saved.");
            AdminTrainersController.load();
        };
        const failed = function (message) {
            Utils.unblock();
            Utils.toast(message, "danger");       // rules only the server can check
        };

        Utils.block();
        if (trainer.id) {
            TrainerService.update(trainer.id, trainer, done, failed);
        } else {
            TrainerService.create(trainer, done, failed);
        }
    },

    openDeleteModal: function (id) {
        const trainer = AdminTrainersController.trainers.find(t => t.id === id);
        $("#delete-trainer-name").text(trainer.first_name + " " + trainer.last_name);
        $("#confirm-delete-trainer").data("id", id);
        Utils.showModal("#delete-trainer-modal");
    },

    remove: function () {
        Utils.block();
        TrainerService.remove($("#confirm-delete-trainer").data("id"), function () {
            Utils.unblock();
            Utils.hideModal("#delete-trainer-modal");
            Utils.toast("Trainer deleted.");
            AdminTrainersController.load();
        }, function (message) {
            Utils.unblock();
            Utils.hideModal("#delete-trainer-modal");
            Utils.toast(message, "danger");       // e.g. "This trainer is assigned to 2 course(s)."
        });
    }
};
