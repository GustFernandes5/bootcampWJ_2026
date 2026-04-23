/*************************************************************************
 * ADOBE CONFIDENTIAL
 * ___________________
 *
 *  Copyright 2021 Adobe
 *  All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe and its suppliers, if any.  The
 * intellectual and technical concepts contained herein are
 * proprietary to Adobe and its suppliers and are protected
 * by all applicable intellectual property laws, including
 * trade secret and copyright laws.  Dissemination of this
 * information or reproduction of this material is strictly
 * forbidden unless prior written permission is obtained
 * from Adobe.
 **************************************************************************/

(function ($, $document, $window) {
    "use strict";

    // RSID should start with lowercase alphabets or numbers. It could contain '.' and '-' afterwards.
    let RSIDRegExp = new RegExp('^[a-z0-9]+[a-z0-9.-]*$');
    const isForms = Granite.Toggles.isEnabled("FT_CQ-4350574") && Granite.HTTP.getPath().includes("/content/forms/af/");

    $(window).adaptTo("foundation-registry").register("foundation.validation.validator", {
        selector: "[data-validation='com.adobe.aem.dx.setup.automation.rsid-validation']",
        validate: function(el) {
            let fieldValue = el.value;
            if (fieldValue && !RSIDRegExp.test(fieldValue)) {
                return Granite.I18n.get('Report Suite ID must be lowercase alphabets, numbers or the symbols \'.\' and \'-\'');
            }
            if(fieldValue && fieldValue.length > 10){
                return Granite.I18n.get('Please enter Report Suite ID no longer than 10 characters');
            }
        }
    });

    $document.on("foundation-contentloaded", (e) => {

        // This event is triggered multiple times during the lifetime of the wizard as it contains a lazy step,
        // but the initialization below is meant to be executed only once so we bail out for other steps
        if($(e.target).is(".foundation-wizard-step")){return;}

        if($('#sitePath').size() > 0) {
            const sitePath = $('#sitePath').val();
            let siteName = sitePath.split("/")[2];
            if(isForms){
                const formPath = $('#sitePath').val().split("/");
                siteName = formPath[formPath.length-1];
            }
            $(".setup-analytics_form__rsid").prop("value", siteName);
            $("#setupAnalyticsForm").attr("action", Granite.HTTP.externalize(`${sitePath}.dxsetupautomation.json`) )
        }
    });

}(jQuery, jQuery(document), jQuery(window)));
/*************************************************************************
 * ADOBE CONFIDENTIAL
 * ___________________
 *
 *  Copyright 2021 Adobe
 *  All Rights Reserved.
 *
 * NOTICE:  All information contained herein is, and remains
 * the property of Adobe and its suppliers, if any.  The
 * intellectual and technical concepts contained herein are
 * proprietary to Adobe and its suppliers and are protected
 * by all applicable intellectual property laws, including
 * trade secret and copyright laws.  Dissemination of this
 * information or reproduction of this material is strictly
 * forbidden unless prior written permission is obtained
 * from Adobe.
 **************************************************************************/

(function ($, $document, $window) {
    "use strict";

    const ui = $window.adaptTo("foundation-ui");
    const isForms = Granite.Toggles.isEnabled("FT_CQ-4350574") && Granite.HTTP.getPath().includes("aem/forms.html/");

    function initDashboard() {

        $(".setup-analytics__button").off("click").on("click", () => {
            const $selectedItems = $(".foundation-selections-item");
            let siteContent = $selectedItems.data("foundation-collection-item-id");
            if(isForms) {
                siteContent = sanitizeFormsPath($selectedItems.data("foundation-collection-item-id"));
            }
            window.location.href = window.Granite.HTTP.externalize(`/mnt/overlay/wcm/dx-setup-automation/components/analytics/wizard.html${siteContent}`);
        });

        if(!isForms) {
            $document.on("foundation-selections-change", ".cq-siteadmin-admin-childpages", updateDashboard);
        } else {
            $document.on("foundation-selections-change", ".foundation-collection", updateDashboard);
        }

        updateDashboard();
    }

    function updateDashboard() {

        const setupFailedLabelText = Granite.I18n.get('Previous attempt to integrate to Adobe Analytics has failed.');
        const setupSuccessLabelText = (!isForms) ? Granite.I18n.get('This site has been connected to Adobe Analytics and Adobe Experience Platform.') : Granite.I18n.get('This Form has been connected to Adobe Analytics and Adobe Experience Platform.');
        const analyticsDetailsLabelText = (!isForms) ? Granite.I18n.get('Now, get insights and optimize site performance with powerful Experience Cloud capabilities.') : Granite.I18n.get('Now, get insights and optimize form performance with powerful Experience Cloud capabilities.');
        const completedTasklistDescription = Granite.I18n.get('The following tasks have been completed:');
        const INSTRUMENTATION = Granite.I18n.get('Pages and Components instrumented to emit events and data elements for collection.');
        const TAGS_INITIALIZED = (!isForms) ? Granite.I18n.get('Experience Platform Tags initialized to deploy data collection extensions on the site.') : Granite.I18n.get('Experience Platform Tags initialized to deploy data collection extensions on the form.');
        const REPORT_SUITE_CREATED = (!isForms) ? Granite.I18n.get('Adobe Analytics Report Suites created to aggregate site performance data.') : Granite.I18n.get('Adobe Analytics Report Suites created to aggregate form performance data.');
        const RETRY_INTEGRATION = Granite.I18n.get('Try connecting again by clicking the button below:');
        const TUTORIAL_LINK = (!isForms) ? 'https://experienceleague.adobe.com/docs/experience-manager-cloud-service/content/sites/integrations/adobe-analytics-exc-setup-automation.html' : "https://www.adobe.com/go/learn_aem_forms_integrate_adobe_analytics_forms_cs";
        const EMPTY_STRING_FOR_FORMS = Granite.I18n.get('Select an item to see the form controls');

        const $selectedItems = $(".foundation-selections-item");
        const $empty = $(".analytics-dashboard__empty");
        const $container = $(".analytics-dashboard__theme");

        const $setupIntegrationLabel = $('.setup-analytics__label');
        const $setupIntegrationInfoContainer = $('.setup-analytics-info__container');
        const $integrationDetailsContainer = $('.setup-analytics-details__container');
        const $integrationSetupButton = $('.setup-analytics__button');
        const $analyticsDetailsContainer = $('.analytics-details__container');

        if ($selectedItems.size() === 1) {
            let siteName = $selectedItems.data("foundation-collection-item-id").split("/")[2];
            if(isForms){
                const sitePath = sanitizeFormsPath($selectedItems.data("foundation-collection-item-id")).split("/");
                siteName = sitePath[sitePath.length-1];
            }

            ui.wait();

            return fetch(getConfigUrl(siteName))
                .then(response => {
                    if (!response.ok) {
                        throw Error(response.statusText);
                    }
                    return response.text();
                })
                .then((text) => text.length ? JSON.parse(text) : {}) // handle empty response
                .then(({jobId, integrationStatus, lastModified, jobExists, analyticsHomeUrl, reportSuites}) => {
                    $integrationDetailsContainer.empty();
                    $setupIntegrationInfoContainer.empty();
                    $analyticsDetailsContainer.empty();
                    $integrationSetupButton.prop('disabled', false);

                    let btn1;
                    switch (integrationStatus) {
                        case "queued":
                        case "inProgress":
                            $setupIntegrationLabel.prop('hidden', false);
                            $integrationSetupButton.prop('hidden', false);
                            btn1 = getStatusButton(jobId, Granite.I18n.get('Check Integration Status'), 'refresh', 'check-integration__button');
                            $integrationSetupButton.prop('disabled', true);
                            $integrationDetailsContainer.append(btn1);
                            break;

                        case "success":
                            $setupIntegrationLabel.prop('hidden', true);
                            $integrationSetupButton.prop('hidden', true);

                            let setupSuccessText = createLabelFromIconAndText('plug', setupSuccessLabelText);
                            $setupIntegrationInfoContainer.append(setupSuccessText);

                            let taskListDescription = createElementWithClassName('p', 'analytics-task-list-description');
                            taskListDescription.innerText = completedTasklistDescription;
                            $setupIntegrationInfoContainer.append(taskListDescription);

                            let taskList = new Coral.List();
                            [INSTRUMENTATION, TAGS_INITIALIZED, REPORT_SUITE_CREATED].forEach(
                                (taskDescription) => {
                                    taskList.appendChild(createListItem(taskDescription));
                                })
                            $setupIntegrationInfoContainer.append(taskList);

                            let setupCompletionText = createElementWithClassName('p', 'italic-details-text');
                            setupCompletionText.innerHTML = Granite.I18n.get("Integration completed on ${0}", moment(lastModified).format("MMMM Do, YYYY h:mm:ss a"), "");
                            if (reportSuites) {
                                setupCompletionText.innerHTML += Granite.I18n.get(" The report suites are: ${0} ", reportSuites, "");
                            }
                            addLogsLinkIfJobExists(jobExists, jobId, setupCompletionText);
                            $setupIntegrationInfoContainer.append(setupCompletionText);

                            let divider = document.createElement('span');
                            divider.innerHTML = '<br><hr><br>';
                            $setupIntegrationInfoContainer.append(divider);

                            let analyticsLabel = createLabelFromIconAndText('graphBarVerticalStacked', analyticsDetailsLabelText);
                            $analyticsDetailsContainer.append(analyticsLabel);
                            $analyticsDetailsContainer.append(document.createElement('br'));
                            $analyticsDetailsContainer.append(createAnalyticsDetailsList(analyticsHomeUrl, TUTORIAL_LINK));
                            break;

                        case "failed":
                            $setupIntegrationLabel.prop('hidden', true);
                            $integrationSetupButton.prop('hidden', false);
                            $integrationSetupButton.prop('disabled', false);
                            $setupIntegrationInfoContainer.empty();
                            let setupFailedText = createLabelFromIconAndText('alert', setupFailedLabelText);
                            $setupIntegrationInfoContainer.append(setupFailedText);

                            let integrationFailedAtPara = createElementWithClassName('p', 'italic-details-text');
                            integrationFailedAtPara.innerHTML = Granite.I18n.get("Integration failed on ${0}", moment(lastModified).format("MMMM Do, YYYY h:mm:ss a"), "");
                            addLogsLinkIfJobExists(jobExists, jobId, integrationFailedAtPara);
                            $setupIntegrationInfoContainer.append(integrationFailedAtPara);

                            let retryIntegrationPara = createElementWithClassName('p', 'details-text');
                            retryIntegrationPara.innerText = RETRY_INTEGRATION;
                            $setupIntegrationInfoContainer.append(retryIntegrationPara);

                            $analyticsDetailsContainer.append(createTutorialLinkElement(TUTORIAL_LINK));
                            break;

                        default:
                            $setupIntegrationLabel.prop('hidden', false);
                            $integrationSetupButton.prop('hidden', false);
                            $integrationSetupButton.prop('disabled', false);
                            $analyticsDetailsContainer.append(createTutorialLinkElement(TUTORIAL_LINK));
                            break;
                    }

                    $container.prop("hidden", false);
                    $empty.hide();
                    ui.clearWait();
                })
                .catch(error => {
                    $integrationDetailsContainer.empty();
                    $container.prop("hidden", false);
                    $empty.hide();
                    ui.clearWait();
                });
        }

        $container.prop("hidden", true);
        if(isForms) {
            $empty.text(EMPTY_STRING_FOR_FORMS)
        }
        $empty.show();

        return Promise.resolve();
    }

    function getStatusButton(jobId, _label, _icon, _class) {
        let btn =  new Coral.Button().set({
            label: {
                innerHTML: Granite.I18n.getVar(_label)
            },
            icon: _icon,
            iconSize: "S",
            variant: "quiet"
        });

        btn.className += ' ' + _class;

        btn.off("click").on("click", () => {
            window.location.href = window.Granite.HTTP.externalize(`/mnt/overlay/granite/async/content/asyncjobs/jobdetails.html?jobid=${jobId}`);
        });
        return btn;
    }

    function createLabelFromIconAndText(iconName, text) {

        let row = createElementWithClassName('div', 'row');

        let labelIconColumn = createElementWithClassName('div', 'column left');
        let alertIcon = createCoralIcon(iconName, 'S');
        labelIconColumn.appendChild(alertIcon);

        let labelTextColumn = createElementWithClassName('div', 'column right');
        let labelText = createElementWithClassName('div', 'label-text');
        labelText.innerText = text;
        labelTextColumn.appendChild(labelText);

        row.appendChild(labelIconColumn);
        row.appendChild(labelTextColumn);
        return row;
    }

    function createElementWithClassName(tag, className) {
        if (tag && className) {
            let element = document.createElement(tag);
            element.className += className;
            return element;
        }
    }

    function createCoralIcon(icon, size) {
        return new Coral.Icon().set({
            icon: icon,
            size: size,
            style: 'padding: 4px 0 3px 0;'
        });
    }

    function createListItem(innerHTML) {
        let item = new Coral.List.Item();
        item.className += 'success-page-list-items';
        item.set('icon', 'circle');
        item.innerHTML = innerHTML;
        if (item._elements && item._elements.icon) {
            item._elements.icon.size = "XS";
            item._elements.icon.style.padding = "4px 0 0 0";
        }
        return item;
    }

    function addLogsLinkIfJobExists(jobExists, jobId, element) {
        if (jobExists) {
            let jobLink = window.Granite.HTTP.externalize(`/mnt/overlay/granite/async/content/asyncjobs/jobdetails.html?jobid=${jobId}`);
            element.innerHTML += `(<a href=${jobLink}>logs</a>).`;
        }
    }

    function createAnalyticsDetailsList(analyticsHomeUrl, tutorialLink) {
        let analyticsList = new Coral.List();
        if (analyticsHomeUrl) {
            let navigationItem = createListItem(Granite.I18n.get('Go to <a href="${0}" target="_blank">Adobe Analytics</a>to view and analyze performance data', analyticsHomeUrl, ""));
            analyticsList.appendChild(navigationItem);
        }
        let docItem = createListItem(getTutorialAndDocumentationHTML(tutorialLink));
        analyticsList.appendChild(docItem);
        return analyticsList;
    }

    function getConfigUrl(siteName) {
        if(isForms) {
            let formPath = window.Granite.HTTP.getPath();
            formPath = sanitizeFormsPath(formPath.substring(formPath.indexOf("/content/")));
            return window.Granite.HTTP.externalize(`${formPath}/${siteName}.dxsetupautomation.json`);
        }
        return window.Granite.HTTP.externalize(`/content/${siteName}.dxsetupautomation.json`);
    }

    function createTutorialLinkElement(tutorialLink) {
        let element = document.createElement('span');
        element.innerHTML = getTutorialAndDocumentationHTML(tutorialLink);
        return element;
    }

    function getTutorialAndDocumentationHTML(tutorialLink) {
        return  Granite.I18n.get('Tutorials and Documentation available <a href="{0}" target="_blank">here</a>.', tutorialLink, "");
    }

    function sanitizeFormsPath(path) {
        return path.replace("dam/formsanddocuments", "forms/af");
    }

    $document.on("foundation-contentloaded", initDashboard);

}(jQuery, jQuery(document), jQuery(window)));

