$(window).keyup(function (e) {
    handleKey(e);
    console.log("keyboard-Nav: keydown called: " + e.which);
});


function handleEnter(e) {
    if ((e.which === 13) || (e.which === 32)) {  //ENTER, SPACE
        //console.log(e.target);

        if (document.activeElement.children.length>0) {
            document.activeElement.children[0].click();
        }
        else {
            document.activeElement.click();
        }
        
    }
}


function handleKey(e) {
    var bUpdateNeeded = false;
    
    if (e.which===9) {
        $(document.activeElement).focus();
    }
    else if ([37, 39].indexOf(e.which) >= 0)
    {
        if (document.activeElement.type != 'text') {
            var idx = 0;
            focusable = ":input, a[href]";
            var $focusable = $(focusable)
            .not(":disabled")
            .not(":hidden");


            if (e.which === 37) {
                idx = $focusable.index(document.activeElement) - 1;
                if (idx < 0) {
                    idx = $focusable.length - 1;
                }
            }
            else {
                idx = $focusable.index(document.activeElement) + 1;
                if (idx >= $focusable.length) {
                    idx = 0;
                }
            }
            $focusable[idx].focus();
        }
    }

}
