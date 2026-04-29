export default function Spinner ({ text = "Loading..."}){

    return(
        <div style={{ textAlign: "center", marginTop: "20px"}}>
            <div className="spinner"></div>
            <div>{text}</div>
        </div>
    );
}