export default function Dashboard ({sessions }){

    return (
        <div className="dashboard-stats">
            <h3> Quick Summary</h3>
            <p> you have{sessions?.length || 0} active devices connected</p>
        </div>
    )
}