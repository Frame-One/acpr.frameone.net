// scrollIntoView would also move the document, which hides part of the page behind the app bar
export const scrollToElement = (element) => {
    const container = element?.closest('.app-page-container');
    if (container) {
        container.scrollTop += element.getBoundingClientRect().top - container.getBoundingClientRect().top;
    }
}
