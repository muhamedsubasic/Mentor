/*
 * Admin – trainers: list + add/edit/delete with modals.
 */
const AdminTrainersPage = {
    trainers: [],

    init: function () {
        AdminTrainersPage.load();

        $("#add-trainer-button").off("click").on("click", function () {
            $("#trainer-form")[0].reset();
            $("#trainer-form [name=id]").val("");
            $("#trainer-modal-title").text("Add Trainer");
            Utils.showModal("#trainer-modal");
        });
        $("#trainer-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            AdminTrainersPage.save(Utils.formData("#trainer-form"));
        });
        $("#confirm-delete-trainer").off("click").on("click", AdminTrainersPage.remove);

        $("#trainers-table").off("click")
            .on("click", ".btn-edit", function () { AdminTrainersPage.openEditModal($(this).data("id")); })
            .on("click", ".btn-delete", function () { AdminTrainersPage.openDeleteModal($(this).data("id")); });
    },

    load: function () {
        RestClient.get("trainers", function (trainers) {
            AdminTrainersPage.trainers = trainers;
            AdminTrainersPage.render(trainers);
        });
    },

    render: function (trainers) {
        if (trainers.length === 0) {
            $("#trainers-table").html(Utils.emptyRow(4, "No trainers yet."));
            return;
        }
        $("#trainers-table").html(trainers.map(trainer => `
            <tr>
                <td>${trainer.id}</td>
                <td><strong>${Utils.escape(trainer.first_name + " " + trainer.last_name)}</strong></td>
                <td>${Utils.escape(trainer.specialty || "–")}</td>
                <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-primary btn-edit" data-id="${trainer.id}" title="Edit"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-sm btn-danger btn-delete" data-id="${trainer.id}" title="Delete"><i class="bi bi-trash"></i></button>
                </td>
            </tr>`).join(""));
    },

    openEditModal: function (id) {
        const trainer = AdminTrainersPage.trainers.find(t => t.id === id);
        Utils.fillForm("#trainer-form", {
            id: trainer.id, first_name: trainer.first_name, last_name: trainer.last_name, specialty: trainer.specialty
        });
        $("#trainer-modal-title").text("Edit Trainer");
        Utils.showModal("#trainer-modal");
    },

    save: function (trainer) {
        const done = function () {
            Utils.hideModal("#trainer-modal");
            Utils.toast("Trainer saved.");
            AdminTrainersPage.load();
        };
        if (trainer.id) {
            RestClient.put("trainers/" + trainer.id, trainer, done);
        } else {
            RestClient.post("trainers", trainer, done);
        }
    },

    openDeleteModal: function (id) {
        const trainer = AdminTrainersPage.trainers.find(t => t.id === id);
        $("#delete-trainer-name").text(trainer.first_name + " " + trainer.last_name);
        $("#confirm-delete-trainer").data("id", id);
        Utils.showModal("#delete-trainer-modal");
    },

    remove: function () {
        RestClient.delete("trainers/" + $("#confirm-delete-trainer").data("id"), function () {
            Utils.hideModal("#delete-trainer-modal");
            Utils.toast("Trainer deleted.");
            AdminTrainersPage.load();
        }, function (message) {
            Utils.hideModal("#delete-trainer-modal");
            Utils.toast(message, "danger");       // e.g. "This trainer is assigned to 2 course(s)."
        });
    }
};
