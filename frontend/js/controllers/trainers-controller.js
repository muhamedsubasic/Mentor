/*
 * Trainers – public list of trainers with the courses each one teaches.
 */
const TrainersController = {
    init: function () {
        TrainersController.load();

        $("#trainers-list").off("click").on("click", ".course-link", function (event) {
            event.preventDefault();
            Utils.openCourse($(this).data("id"));
        });
    },

    /** Two requests; render only when BOTH answers are there. */
    load: function () {
        TrainerService.getAll(function (trainers) {
            CourseService.getAll(function (courses) {
                TrainersController.render(trainers, courses);
            });
        });
    },

    render: function (trainers, courses) {
        if (trainers.length === 0) {
            $("#trainers-list").html('<div class="col-12 text-center text-muted py-5">No trainers yet.</div>');
            return;
        }
        $("#trainers-list").html(trainers.map(trainer => {
            const own = courses.filter(c => c.trainer_id === trainer.id);
            const links = own.length
                ? own.map(c => `<a href="#course-details" class="course-link d-block" data-id="${Utils.escape(c.id)}">${Utils.escape(c.name)}</a>`).join("")
                : '<span class="text-muted">No courses yet</span>';
            return `
                <div class="col-lg-4 col-md-6 member">
                    <div class="member-img">
                        <img src="${Utils.trainerImage(trainer.id)}" class="img-fluid trainer-photo" alt="">
                    </div>
                    <div class="member-info text-center">
                        <h4>${Utils.escape(trainer.first_name + " " + trainer.last_name)}</h4>
                        <span>${Utils.escape(trainer.specialty || "Trainer")}</span>
                        <p>${links}</p>
                    </div>
                </div>`;
        }).join(""));
    }
};
