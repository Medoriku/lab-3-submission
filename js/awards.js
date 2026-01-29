// Awards scroller functionality
document.addEventListener('DOMContentLoaded', function() {
    const scrollers = document.querySelectorAll('.awards-scroller');
    const buttons = document.querySelectorAll('.scroller-btn');
    
    buttons.forEach(button => {
        button.addEventListener('click', function() {
            const direction = this.dataset.dir;
            const scroller = this.parentElement.querySelector('.awards-scroller');
            const scrollAmount = 300;
            
            if (direction === '1') {
                scroller.scrollLeft += scrollAmount;
            } else {
                scroller.scrollLeft -= scrollAmount;
            }
        });
    });
});
