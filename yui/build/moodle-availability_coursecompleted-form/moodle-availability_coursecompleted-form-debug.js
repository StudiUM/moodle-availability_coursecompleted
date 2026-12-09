YUI.add('moodle-availability_coursecompleted-form', function (Y, NAME) {

/**
 * JavaScript for form editing course completed condition.
 *
 * @module moodle-availability_coursecompleted-form
 */
M.availability_coursecompleted = M.availability_coursecompleted || {};

// Class M.availability_coursecompleted.form @extends M.core_availability.plugin.
M.availability_coursecompleted.form = Y.Object(M.core_availability.plugin);

// Options available for selection.
M.availability_coursecompleted.form.completed = null;

/**
 * Initialises this plugin.
 *
 * @method initInner
 * @param {Array} courses Array of objects containing courseid => shortname
 * @param {Array} editablecourses Same as courses, restricted to the courses the user can edit
 */
M.availability_coursecompleted.form.initInner = function(courses, editablecourses) {
    this.courses = courses;
    this.editablecourses = editablecourses;
};

/**
 * Fills the course selector with the requested courses and turns it into an autocomplete element.
 *
 * @method fillCourses
 * @param {Y.Node} node The node of the condition.
 * @param {String} value The course id to select.
 */
M.availability_coursecompleted.form.fillCourses = function(node, value) {
    var onlyeditable = node.one('input[name=editableonly]').get('checked');
    var list = onlyeditable ? this.editablecourses : this.courses;
    var selectid = node.one('input[name=editableonly]').get('id').replace('editableonly', 'courses');
    var html = '<select class="form-select" id="' + selectid + '" name="courses">';
    var found = false;
    for (var i = 0; i < list.length; i++) {
        var course = list[i];
        found = found || ('' + course.id) === value;
        // String has already been escaped using format_string.
        html += '<option value="' + course.id + '">' + course.name + '</option>';
    }
    html += '</select>';
    node.one('.availability-coursecompleted-courses').setHTML(html);
    node.one('select[name=courses]').set('value', found ? value : '0');

    // The node must be attached to the page before the autocomplete can be created.
    var enhance = function() {
        if (!node.inDoc()) {
            Y.later(50, null, enhance);
            return;
        }
        require(['core/form-autocomplete'], function(autocomplete) {
            // The default 'noselection' and 'nosuggestions' strings of the autocomplete are used.
            autocomplete.enhance('#' + selectid, false, '', M.util.get_string('select', 'availability_coursecompleted'))
                .then(function() {
                    // The core adds an empty option to a single select so that it can be deselected. Deselecting is done
                    // with the X of the selection, so this option is excluded from the suggestions.
                    node.getDOMNode().querySelectorAll('select[name=courses] option:not([value])').forEach(function(option) {
                        option.setAttribute('data-enabled', 'disabled');
                    });
                    return true;
                });
        });
    };
    enhance();
};

M.availability_coursecompleted.form.getNode = function(json) {
    // Create HTML structure.
    var uniqueid = Y.guid().replace(/[^a-zA-Z0-9]/g, '');
    var tit = M.util.get_string('title', 'availability_coursecompleted');
    var html = '<label class="mb-3"><span class="p-r-1">' + tit + '</span>';
    html += '<span class="availability-coursecompleted"><select class="form-select" name="id" title="' + tit + '">';
    html += '<option value="1">' + M.util.get_string('yes', 'moodle') + '</option>';
    html += '<option value="0">' + M.util.get_string('no', 'moodle') + '</option>';
    html += '</select></span></label><br/>';
    html += '<div class="form-check mb-3 w-100"><input type="checkbox" class="form-check-input" name="editableonly" ';
    html += 'id="editableonly' + uniqueid + '"/>';
    html += '<label class="form-check-label" for="editableonly' + uniqueid + '">';
    html += M.util.get_string('editableonly', 'availability_coursecompleted') + '</label></div>';
    var tut = M.util.get_string('select', 'availability_coursecompleted');
    html += '<div class="mb-3 w-100"><label class="p-r-1" for="courses' + uniqueid + '">' + tut + '</label>';
    html += '<span class="availability-coursecompleted-courses"></span></div>';
    var node = Y.Node.create('<span class="d-flex flex-wrap align-items-center">' + html + '</span>');

    // Set initial values (leave default 'choose' if creating afresh).
    var courseid = '0';
    if (json.creating === undefined) {
        if (json.id !== undefined) {
            node.one('select[name=id]').set('value', '' + json.id);
        } else if (json.id === undefined) {
            node.one('select[name=id]').set('value', 0);
        }
        if (json.courseid !== undefined) {
            courseid = '' + json.courseid;
        }
    }
    this.fillCourses(node, courseid);
    node.one('input[name=editableonly]').on('change', function() {
        var current = node.one('select[name=courses]').get('value');
        M.availability_coursecompleted.form.fillCourses(node, current);
    });

    // Add event handlers (first time only).
    if (!M.availability_coursecompleted.form.addedEvents) {
        M.availability_coursecompleted.form.addedEvents = true;
        var root = Y.one('.availability-field');
        root.delegate('change', function() {
            // Just update the form fields.
            M.core_availability.form.update();
        }, '.availability_coursecompleted select');
    }

    return node;
};

M.availability_coursecompleted.form.fillValue = function(value, node) {
    value.id = parseInt(node.one('select[name=id]').get('value'));
    // No selection means the current course.
    value.courseid = parseInt(node.one('select[name=courses]').get('value')) || 0;
};


}, '@VERSION@', {"requires": ["base", "node", "event", "moodle-core_availability-form"]});
