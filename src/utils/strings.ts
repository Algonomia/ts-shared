function cropText(text: string, maxLength = 60, trailing = '...') {
    return text?.length > maxLength ? text.slice(0, maxLength) + trailing : text;
}

function cropTextMiddle(text: string, maxLength = 60, trailing = '...') {
    if ((text?.length - trailing.length) <= maxLength) {
        return { cropped_text: text, is_cropped: false };
    }
    const slicedText: string = sliceTextMiddle(text, maxLength, trailing);
    return { cropped_text: slicedText, is_cropped: true };
}

function sliceTextMiddle(text: string, maxLength = 60, trailing = '...'): string {
    const head: string = text.slice(0, Math.floor(maxLength / 2));
    const tail: string = text.slice(text.length - Math.floor(maxLength / 2 + 1));
    return head + trailing + tail;
}

export const StringUtils = {
    cropText,
    cropTextMiddle,
    sliceTextMiddle,
};
