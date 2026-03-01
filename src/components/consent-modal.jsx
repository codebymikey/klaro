import React from 'react';
import { Close } from './icons';
import Services from './services';
import Purposes from './purposes';
import Text from './text';

const focuableTags = [
    "a[href]:not([tabIndex='-1'])",
    "area[href]:not([tabIndex='-1'])",
    "input:not([disabled]):not([tabIndex='-1'])",
    "select:not([disabled]):not([tabIndex='-1'])",
    "textarea:not([disabled]):not([tabIndex='-1'])",
    "button:not([disabled]):not([tabIndex='-1'])",
    "iframe:not([tabIndex='-1'])",
    "[tabIndex]:not([tabIndex='-1'])",
    "[contentEditable=true]:not([tabIndex='-1'])"
  ].join(',')

export default class ConsentModal extends React.Component {

    constructor(props) {
        super(props);
        this.handleKeyPress = this.handleKeyPress.bind(this);
    }

    componentDidMount() {
        if (this.closeButtonRef) {
            this.closeButtonRef.focus();
        }
        window.addEventListener('keydown', this.handleKeyPress)
    }

    componentWillUnmount() {
        window.removeEventListener('keydown', this.handleKeyPress);
    }

    handleKeyPress(event) {
        if (event.key === 'Tab' || event.keyCode === 9) {
            if (!this.consentModalRef) {
                return
            }
            // Get all focusable elements inside the container
            const focusableElements = this.consentModalRef.querySelectorAll(focuableTags);
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];
    
            // If Shift + Tab on the first focusable element, move focus to the last
            if (event.shiftKey && document.activeElement === firstElement) {
                event.preventDefault();
                lastElement.focus();
            }
            else if (!event.shiftKey && document.activeElement === lastElement) {
                // If we're Tabbing on the last focusable element, move focus back to the first
                event.preventDefault();
                firstElement.focus();
            }
        }
        else if (event.key === 'Escape' || event.keyCode === 27) {
            // Hide the current modal.
            this.props.hide();
        }
    }

    render() {
        const {
            hide,
            confirming,
            saveAndHide,
            acceptAndHide,
            declineAndHide,
            config,
            manager,
            lang,
            t,
        } = this.props;
        const { embedded } = config;
        const groupByPurpose =
            config.groupByPurpose !== undefined ? config.groupByPurpose : true;

        let closeLink;
        if (!config.mustConsent) {
            closeLink = (
                <button
                    title={t(['close'])}
                    aria-label={t(['close'])}
                    className="hide"
                    type="button"
                    onClick={hide}
                    tabIndex="0"
                    ref={(div) => {
                        this.closeButtonRef = div;
                    }}
                >
                    <Close t={t} />
                </button>
            );
        }

        let declineButton;

        if (!config.hideDeclineAll && !manager.confirmed)
            declineButton = (
                <button
                    disabled={confirming}
                    className="cm-btn cm-btn-decline cm-btn-danger cn-decline"
                    type="button"
                    onClick={declineAndHide}
                >
                    {t(['decline'])}
                </button>
            );
        let acceptAllButton;
        const acceptButton = (
            <button
                disabled={confirming}
                className="cm-btn cm-btn-success cm-btn-info cm-btn-accept"
                type="button"
                onClick={saveAndHide}
            >
                {t([manager.confirmed ? 'save' : 'acceptSelected'])}
            </button>
        );
        if (config.acceptAll && !manager.confirmed) {
            acceptAllButton = (
                <button
                    disabled={confirming}
                    className="cm-btn cm-btn-success cm-btn-accept-all"
                    type="button"
                    onClick={acceptAndHide}
                >
                    {t(['acceptAll'])}
                </button>
            );
        }

        let ppUrl;
        // to do: deprecate and remove this (also, this is duplicated from the notice)
        if (config.privacyPolicy !== undefined) {
            if (typeof config.privacyPolicy === 'string')
                ppUrl = config.privacyPolicy;
            else if (typeof config.privacyPolicy === 'object') {
                ppUrl =
                    config.privacyPolicy[lang] || config.privacyPolicy.default;
            }
        } else {
            // this is the modern way
            ppUrl = t(['!', 'privacyPolicyUrl'], { lang: lang });
            if (ppUrl !== undefined) ppUrl = ppUrl.join('');
        }

        let ppLink;
        if (ppUrl !== undefined)
            ppLink = (
                <a key="ppLink" href={ppUrl} target="_blank" rel="noopener">
                    {t(['privacyPolicy', 'name'])}
                </a>
            );

        let servicesOrPurposes;

        if (groupByPurpose)
            servicesOrPurposes = (
                <Purposes t={t} config={config} manager={manager} lang={lang} />
            );
        else
            servicesOrPurposes = (
                <Services t={t} config={config} manager={manager} lang={lang} />
            );

        const innerModal = (
            <div className="cm-modal cm-klaro">
                <div className="cm-header">
                    {closeLink}
                    <h1 id="cm-model-title" className="title">
                        <Text
                            config={config}
                            text={t(['consentModal', 'title'])}
                        />
                    </h1>
                    <p>
                        <Text
                            config={config}
                            text={[t(['consentModal', 'description'])].concat(
                                (ppLink &&
                                    [' '].concat(
                                        t(['privacyPolicy', 'text'], {
                                            privacyPolicy: ppLink,
                                        })
                                    )) ||
                                    []
                            )}
                        />
                    </p>
                </div>
                <div className="cm-body">{servicesOrPurposes}</div>
                <div className="cm-footer">
                    <div className="cm-footer-buttons">
                        {declineButton}
                        {acceptButton}
                        {acceptAllButton}
                    </div>
                    {!config.disablePoweredBy && (
                        <p className="cm-powered-by">
                            <a
                                target="_blank"
                                href={
                                    config.poweredBy ||
                                    'https://kiprotect.com/klaro'
                                }
                                rel="noopener"
                            >
                                {t(['poweredBy'])}
                            </a>
                        </p>
                    )}
                </div>
            </div>
        );

        let modalProps = {};
        if (config.noticeAsModal) {
            modalProps = {
                role: 'dialog',
                tabIndex: '-1',
                ariaModal: true,
                ariaLabelledBy: 'cm-model-title',
                ariaDescribedBy: 'id-cookie-notice',
                ref: (div) => {
                    this.consentModalRef = div;
                }
            }
        }
        console.log(config);

        if (embedded)
            return <div id="cookieScreen" className="klaro-consent-modal klaro-consent-modal--embed cookie-modal cm-embedded" {...modalProps}>{innerModal}</div>;

        return (
            <div id="cookieScreen" className="klaro-consent-modal cookie-modal" {...modalProps}>
                <div className="cm-bg" onClick={hide} />
                {innerModal}
            </div>
        );
    }
}
